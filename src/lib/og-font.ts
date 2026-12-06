import { readFile } from 'node:fs/promises'
import { join } from 'node:path'

export const geistRegularFont = readFile(
  join(
    process.cwd(),
    'node_modules',
    'next',
    'dist',
    'compiled',
    '@vercel',
    'og',
    'Geist-Regular.ttf',
  ),
)
