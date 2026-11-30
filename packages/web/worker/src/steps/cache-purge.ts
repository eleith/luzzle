import type { Dirent } from 'node:fs'
import { readdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { completed, skipped, type Step, type StepResult } from '../core/step.js'

export const cachePurgeStep: Step<void, void> = {
	name: 'cache.purge',
	async run(_input, ctx): Promise<StepResult<void>> {
		const { config, logger } = ctx
		const cacheDir = config.paths.cache

		let entries: Dirent[]
		try {
			entries = await readdir(cacheDir, { recursive: true, withFileTypes: true })
		} catch (err) {
			const { code, path: missingPath } = err as NodeJS.ErrnoException
			if (code === 'ENOENT' && missingPath === cacheDir) {
				logger.info('cache.purge skipped: cache directory does not exist', { cacheDir })
				return skipped('cache directory does not exist')
			}
			throw err
		}

		// Final Nginx cache filenames are hex keys; in-progress files have a suffix.
		const files = entries.filter((entry) => entry.isFile() && /^[0-9a-f]{32}$/.test(entry.name))
		logger.info('cache.purge starting', { cacheDir, entries: files.length })

		for (const file of files) {
			await rm(path.join(file.parentPath, file.name), { force: true })
		}

		logger.info('cache.purge complete')
		return completed(undefined)
	},
}
