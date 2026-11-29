import { createReleaseNameTemplate, defineConfig } from '@delta-comic/release-cli'

import pkg from './package.json' with { type: 'json' }
export const releaseBranches = ['main', { name: 'next', channel: 'next', prerelease: 'next' }]

export default defineConfig({
  branches: releaseBranches,
  repositoryUrl: pkg.repository.url,
  tagFormat: '${version}',
  plugins: [
    ['@semantic-release/commit-analyzer', { preset: 'angular' }],
    ['@semantic-release/release-notes-generator', { preset: 'angular' }],
    ['@semantic-release/changelog', { changelogFile: 'CHANGELOG.md' }],
    [
      '@semantic-release/github',
      { assets: ['dist/release/*'], releaseNameTemplate: createReleaseNameTemplate() },
    ],
  ],
}).withCI({
  jsonVersionPaths: ['package.json', 'packages/ui/package.json'],
  cargoTomlVersionPaths: [],
  cargoLockPackageNames: [],
  workspace: { manifests: ['packages/*/package.json'] },
  registry: 'https://npm.pkg.github.com/',
})