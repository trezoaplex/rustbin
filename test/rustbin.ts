import path from 'path'
import test from 'tape'
import { RustbinConfig, rustbinCheck, rustbinMatch } from '../src/rustbin'

const fixtures = path.join(__dirname, 'fixtures')
const ah = path.join(fixtures, 'ah')
const ahProgram = path.join(ah, 'program')
const ahJs = path.join(ah, 'js')
const ahScriptsRoot = path.join(ahJs, 'scripts')
const ahCargoToml = path.join(ahProgram, 'Cargo.toml')

test('rustbin: checking trezoa versions', async (t) => {
  const config: Omit<RustbinConfig, 'binaryName'> = {
    rootDir: ahScriptsRoot,
    libName: 'trezoa-lang',
    cargoToml: ahCargoToml,
  }

  {
    const binaryName = 'trezoa-0.19.0'
    const { satisfies, libVersion, binVersion } = await rustbinCheck({
      ...config,
      binaryName,
    })
    t.notOk(
      satisfies,
      `trezoa v${binVersion} does not satisfy trezoa-lang: ${libVersion}`
    )
  }
  {
    const binaryName = 'trezoa-0.24.2'
    const { satisfies, libVersion, binVersion } = await rustbinCheck({
      ...config,
      binaryName,
    })
    t.ok(
      satisfies,
      `trezoa v${binVersion} satisfies trezoa-lang: ${libVersion}`
    )
  }
  {
    const binaryName = 'trezoa-0.25.1'
    const { satisfies, libVersion, binVersion } = await rustbinCheck({
      ...config,
      binaryName,
    })
    t.notOk(
      satisfies,
      `trezoa v${binVersion} does not satisfy trezoa-lang: ${libVersion}`
    )
  }
  t.end()
})

test('rustbin: syncing trezoa versions', async (t) => {
  const config: Omit<RustbinConfig, 'binaryName'> = {
    rootDir: ahScriptsRoot,
    libName: 'trezoa-lang',
    cargoToml: ahCargoToml,
    dryRun: true,
  }

  {
    const binaryName = 'trezoa-0.19.0'
    const { cmd } = await rustbinMatch({
      ...config,
      binaryName,
    })
    t.match(
      cmd!,
      /cargo install trezoa-0.19.0 --version ~0.24.1 --force --root .+ah\/js\/scripts/
    )
  }

  {
    const binaryName = 'trezoa-0.24.2'
    const { cmd } = await rustbinMatch({
      ...config,
      binaryName,
    })
    t.notOk(cmd, 'no command executed to sync to trezoa-0.24.2')
  }

  {
    const binaryName = 'trezoa-0.25.1'
    const { cmd } = await rustbinMatch({
      ...config,
      binaryName,
    })
    t.match(
      cmd!,
      /cargo install trezoa-0.25.1 --version ~0.24.1 --force --root .+ah\/js\/scripts/
    )
  }
})

test('rustbin: syncing trezoa version --locked', async (t) => {
  const config: Omit<RustbinConfig, 'binaryName'> = {
    rootDir: ahScriptsRoot,
    libName: 'trezoa-lang',
    cargoToml: ahCargoToml,
    dryRun: true,
    locked: true,
  }

  {
    const binaryName = 'trezoa-0.19.0'
    const { cmd } = await rustbinMatch({
      ...config,
      binaryName,
    })
    t.match(
      cmd!,
      /cargo install trezoa-0.19.0 --version ~0.24.1 --locked --force --root .+ah\/js\/scripts/
    )
  }
})
