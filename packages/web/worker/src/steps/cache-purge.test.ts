import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest'
import { mkdir, mkdtemp, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { cachePurgeStep } from './cache-purge.js'
import type { WorkerContext } from '../services/context.js'
import type { Config } from '@luzzle/web.config'

function makeCtx(cacheDir: string): WorkerContext {
	return {
		config: { paths: { cache: cacheDir } } as unknown as Config,
		logger: {
			debug: vi.fn(),
			info: vi.fn(),
			warn: vi.fn(),
			error: vi.fn(),
			stdout: vi.fn(),
			stderr: vi.fn(),
		},
		rclone: {} as WorkerContext['rclone'],
		db: {} as WorkerContext['db'],
	}
}

describe('cachePurgeStep', () => {
	let cacheDir: string

	beforeEach(async () => {
		cacheDir = await mkdtemp(path.join(tmpdir(), 'luzzle-cache-'))
	})

	afterEach(async () => {
		await rm(cacheDir, { recursive: true, force: true })
	})

	test('skips when the cache directory does not exist', async () => {
		const result = await cachePurgeStep.run(undefined, makeCtx(path.join(cacheDir, 'missing')))
		expect(result.status).toBe('skipped')
	})

	test('removes finished cache entries but keeps directories and in-progress files', async () => {
		const bucket = path.join(cacheDir, '3', 'c7')
		const cacheKey = `${'a'.repeat(29)}c73`
		const inProgress = `${cacheKey}.0000000001`
		await mkdir(bucket, { recursive: true })
		await writeFile(path.join(bucket, cacheKey), 'cached')
		await writeFile(path.join(bucket, inProgress), 'copy in progress')

		const result = await cachePurgeStep.run(undefined, makeCtx(cacheDir))
		expect(result.status).toBe('completed')
		expect(await readdir(bucket)).toEqual([inProgress])
	})

	test('re-throws non-ENOENT errors', async () => {
		const file = path.join(cacheDir, 'file')
		await writeFile(file, '')
		await expect(cachePurgeStep.run(undefined, makeCtx(file))).rejects.toMatchObject({ code: 'ENOTDIR' })
	})
})
