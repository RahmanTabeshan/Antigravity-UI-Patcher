const assert = require('assert');
const { execFileSync } = require('child_process');
const fs = require('fs');
const http = require('http');
const os = require('os');
const path = require('path');
const vm = require('vm');

const WORKSPACE = path.resolve(__dirname, '..');
const pkg = require(path.join(WORKSPACE, 'package.json'));
const core = require(path.join(WORKSPACE, 'font-core.js'));
const { createAppServer } = require(path.join(WORKSPACE, 'font-gui.js'));

function requestHttp(port, method, urlPath, bodyObj = null) {
  return new Promise((resolve, reject) => {
    const payload = bodyObj !== null ? JSON.stringify(bodyObj) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: urlPath,
        method,
        agent: false,
        headers: payload
          ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) }
          : {},
      },
      (res) => {
        const chunks = [];
        res.on('data', c => chunks.push(c));
        res.on('end', () => {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            text: Buffer.concat(chunks).toString('utf8'),
          });
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function packAsarDir(srcDir, destAsar) {
  try {
    const asar = require('@electron/asar');
    await asar.createPackage(srcDir, destAsar);
    return;
  } catch (e) {
    if (e.code !== 'MODULE_NOT_FOUND') throw e;
  }
  const npxCli = path.join(path.dirname(process.execPath), 'node_modules', 'npm', 'bin', 'npx-cli.js');
  execFileSync(process.execPath, [npxCli, '--yes', '@electron/asar', 'pack', srcDir, destAsar], { stdio: 'pipe' });
}

function testSemverAndVersionSync() {
  assert.strictEqual(core.APP_VERSION, pkg.version);
  assert.strictEqual(pkg.version, '1.9.2');
  assert.strictEqual(core.PATCH_SCHEMA_VERSION, 10);
  assert.strictEqual(core.getRepositorySlug(), 'RahmanTabeshan/Antigravity-UI-Patcher');
  assert.deepStrictEqual(core.parseSemver('v5.2.0-beta.1'), {
    major: 5,
    minor: 2,
    patch: 0,
    prerelease: ['beta', '1'],
  });
  assert.strictEqual(core.compareSemver('5.2.0', '5.2.0-rc.1'), 1);
  assert.strictEqual(core.compareSemver('5.2.0-alpha.2', '5.2.0-alpha.10'), -1);

  const versionOut = execFileSync(process.execPath, [path.join(WORKSPACE, 'font-patcher.js'), '--version'], { encoding: 'utf8' });
  assert(versionOut.includes(`v${pkg.version}`) && versionOut.includes(`schema v${core.PATCH_SCHEMA_VERSION}`));
}

function testVbsScriptWindows11Safe() {
  const legacyVbs = path.join(WORKSPACE, 'Antigravity-Font-UI.vbs');
  const vbsPath = path.join(WORKSPACE, 'Antigravity-UI-Patcher.vbs');
  assert(!fs.existsSync(legacyVbs), 'Legacy Antigravity-Font-UI.vbs should be removed after rename');
  const vbs = fs.readFileSync(vbsPath, 'utf8');
  assert(!/\bwmic\b/i.test(vbs), 'Antigravity-UI-Patcher.vbs must not depend on deprecated wmic');
  assert(vbs.includes('Get-CimInstance Win32_Process') && vbs.includes('Stop-Process'), 'VBS must use PowerShell CIM cleanup');
  assert(!vbs.includes('runtime\\node.exe') && vbs.includes('node font-gui.js'), 'VBS must invoke system Node.js directly');

  assert(fs.existsSync(path.join(WORKSPACE, 'LICENSE')), 'MIT LICENSE file must exist');
  const readme = fs.readFileSync(path.join(WORKSPACE, 'README.md'), 'utf8');
  const readmeEn = fs.readFileSync(path.join(WORKSPACE, 'README.en.md'), 'utf8');
  assert(readme.includes('Vazirmatn') && readme.includes('Antigravity-UI-Patcher.vbs') && readme.includes('Node.js') && readme.includes('docs/gui-preview.png'));
  assert(readmeEn.includes('Vazirmatn') && readmeEn.includes('Antigravity-UI-Patcher.vbs') && readmeEn.includes('Node.js 18+') && readmeEn.includes('docs/gui-preview.png'));
  assert(!/\.asar\b|\bide\b|دسکتاپ/i.test(readme), 'README.md must not refer to .asar, IDE, or desktop');
  assert(!/\.asar\b|\bide\b|desktop/i.test(readmeEn), 'README.en.md must not refer to .asar, IDE, or desktop');
  assert(readme.includes('style=for-the-badge') && readmeEn.includes('style=for-the-badge'), 'READMEs must expose graphic language switcher buttons');
  assert(fs.existsSync(path.join(WORKSPACE, 'docs', 'gui-preview.png')), 'GUI preview screenshot must exist');
  const buildPs1 = fs.readFileSync(path.join(WORKSPACE, 'scripts', 'build-portable.ps1'), 'utf8');
  assert(buildPs1.includes('npm install --omit=dev') && !buildPs1.includes('runtime'), 'Portable packager should pre-install @electron/asar without bundling node.exe');

  const backendOk = core.getAsarBackendStatus({ resolve: () => '/fake/asar', npxCli: '/fake/npx' });
  assert.strictEqual(backendOk.installed, true);
  assert.strictEqual(backendOk.mode, 'local');
  const backendNpx = core.getAsarBackendStatus({ resolve: () => { throw new Error('missing'); }, npxCli: '/fake/npx' });
  assert.strictEqual(backendNpx.installed, false);
  assert.strictEqual(backendNpx.mode, 'npx');
}

function testProcessDetection() {
  const sampleCsv = '"Antigravity.exe","1234","Console","1","120,000 K"\r\n"Antigravity.exe","5678","Console","1","90,000 K"\r\n';
  assert.deepStrictEqual(core.parseTasklistPids(sampleCsv, 'Antigravity.exe'), [1234, 5678]);
  assert.deepStrictEqual(core.parseTasklistPids('INFO: No tasks are running which match the specified criteria.\r\n', 'Antigravity.exe'), []);

  const fakeWinAsar = 'C:\\FakeInstall\\Antigravity\\resources\\app.asar';
  const runningResult = core.checkAntigravityRunning(fakeWinAsar, {
    platform: 'win32',
    existsSync: () => true,
    execFileSync: () => '"Antigravity.exe","4321","Console","1","80,000 K"\r\n',
  });
  assert.strictEqual(runningResult.running, true);
  assert.deepStrictEqual(runningResult.pids, [4321]);

  const noExeResult = core.checkAntigravityRunning(fakeWinAsar, {
    platform: 'win32',
    existsSync: () => false,
    execFileSync: () => { throw new Error('Should not invoke tasklist when exe does not exist'); },
  });
  assert.strictEqual(noExeResult.running, false);
}

async function testToolUpdateChecker() {
  const newer = await core.checkToolUpdate({
    currentVersion: '1.0.0',
    fetchJson: async () => ({ statusCode: 200, json: { tag_name: 'v1.2.0', html_url: 'https://github.com/RahmanTabeshan/Antigravity-UI-Patcher/releases/tag/v1.2.0' } }),
  });
  assert.strictEqual(newer.status, 'update_available');
  assert.strictEqual(newer.updateAvailable, true);
  assert.strictEqual(newer.latestVersion, '1.2.0');

  const upToDate = await core.checkToolUpdate({
    currentVersion: '1.0.0',
    fetchJson: async () => ({ statusCode: 200, json: { tag_name: 'v1.0.0' } }),
  });
  assert.strictEqual(upToDate.status, 'up_to_date');
  assert.strictEqual(upToDate.updateAvailable, false);

  const unpublished = await core.checkToolUpdate({
    currentVersion: '1.0.0',
    fetchJson: async () => ({ statusCode: 404, json: [] }),
  });
  assert.strictEqual(unpublished.status, 'unpublished');

  const offline = await core.checkToolUpdate({
    currentVersion: '1.0.0',
    fetchJson: async () => { throw new Error('ENOTFOUND'); },
  });
  assert.strictEqual(offline.status, 'error');
}

function testFontsAndCssRules() {
  const entries = core.scanLocalFonts();
  const families = core.getFontFamilies();
  assert.strictEqual(entries.length, 29);
  assert.strictEqual(families.length, 8);
  assert(!families.includes('Sahel-FD'), 'Sahel-FD must remain removed');
  assert(families.includes('Samim') && families.includes('Mikhak') && families.includes('IBMPlexSansArabic'));

  const weightMap = core.getFontWeightsByFamily();
  assert.deepStrictEqual(weightMap.Vazirmatn, [400, 500, 600, 700]);
  assert.deepStrictEqual(weightMap.Sahel, [400, 600, 700]);

  const css = core.buildCssFromSpec(entries, { uiFont: 'Estedad', uiFontSize: '18px', chatLineHeight: 1.85 });
  const globalMatch = css.match(/^\*:not\([^)]+\)[\s\S]*?\{([\s\S]*?)\}/m);
  assert(globalMatch, 'Expected global font-family rule');
  assert(globalMatch[1].includes("font-family: 'Estedad'"), 'Global rule must set Estedad font-family');
  assert(!globalMatch[1].includes('font-size:'), 'Global rule MUST NOT set font-size');
  assert(!globalMatch[1].includes('line-height:'), 'Global rule MUST NOT set chat line-height');
  assert(!css.includes('font-weight: 400 !important;'), 'Default 400 weight must preserve bold headings/labels');

  assert(css.includes('[data-ag-chat-pane="1"]'));
  assert(css.includes('[data-testid="agent-input-box"]'));
  assert(css.includes('font-size: 18px !important;'));
  assert(css.includes('line-height: 1.85 !important;'));
  assert(css.includes(':not([data-testid="conversation-list-sidebar"])'));

  const bold600Css = core.buildCssFromSpec(entries, { uiFont: 'Estedad', uiFontWeight: 600, uiFontSize: '16px' });
  assert(bold600Css.includes('font-weight: 600 !important;') && bold600Css.includes(':not(strong):not(strong *)'));

  const webviewCss = core.buildCssFromSpec(entries, { uiFont: 'Shabnam', uiFontSize: '17px' }, { forceChatSizeOnDocument: true });
  assert(webviewCss.includes('font-size: 17px !important;'));
  assert(!webviewCss.includes('direction: rtl'));

  const convOnlyRtlCss = core.buildCssFromSpec(entries, { uiFont: 'Vazirmatn', uiFontSize: '16px', chatRtl: true, chatInputRtl: false });
  assert(convOnlyRtlCss.includes('direction: rtl !important;') && convOnlyRtlCss.includes(':not([data-testid="agent-input-box"])'));
  assert(convOnlyRtlCss.includes('direction: ltr !important;') && convOnlyRtlCss.includes('unicode-bidi: isolate !important;'));

  const inputOnlyRtlCss = core.buildCssFromSpec(entries, { uiFont: 'Vazirmatn', uiFontSize: '16px', chatRtl: false, chatInputRtl: true });
  assert(inputOnlyRtlCss.includes('[data-testid="agent-input-box"]') && inputOnlyRtlCss.includes('direction: rtl !important;'));
  assert(!inputOnlyRtlCss.includes('.markdown-body'));

  const autoDirCss = core.buildCssFromSpec(entries, { uiFont: 'Vazirmatn', uiFontSize: '16px', chatRtl: 'auto', chatInputRtl: 'auto' });
  assert(autoDirCss.includes('unicode-bidi: plaintext !important;') && autoDirCss.includes('text-align: start !important;'));
  assert.strictEqual(core.normalizeLineHeight('1.8'), 1.8);
  assert.strictEqual(core.normalizeRtlMode('auto'), 'auto');

  return entries;
}

async function testInjectionCliAndGui(entries) {
  const injectionCode = core.buildInjectionCode(entries, core.DEFAULT_CONFIG);
  const tempResDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-font-test-'));

  try {
    const mockAppDir = path.join(tempResDir, 'app_src');
    const mockResources = path.join(tempResDir, 'resources');
    const mockAsar = path.join(mockResources, 'app.asar');
    fs.mkdirSync(path.join(mockAppDir, 'dist'), { recursive: true });
    fs.mkdirSync(mockResources, { recursive: true });
    fs.writeFileSync(path.join(mockAppDir, 'package.json'), JSON.stringify({ name: 'mock-app', main: 'dist/main.js' }));
    fs.writeFileSync(path.join(mockAppDir, 'dist', 'main.js'), 'console.log("mock main");\n', 'utf8');

    let webContentsCreatedCb = null;
    const mockSandbox = {
      require: (id) => {
        if (id === 'electron') {
          return {
            app: {
              isReady: () => false,
              whenReady: () => Promise.resolve(),
              on: (ev, cb) => { if (ev === 'web-contents-created') webContentsCreatedCb = cb; },
            },
            protocol: { registerSchemesAsPrivileged: () => {}, handle: () => {} },
            net: { fetch: () => ({}) },
          };
        }
        return require(id);
      },
      process: { resourcesPath: mockResources },
      URL,
      Response: class { constructor(body, init) { this.body = body; this.status = init.status; } },
      setTimeout: () => 0,
      console,
    };
    vm.runInNewContext(injectionCode, mockSandbox);

    fs.writeFileSync(path.join(mockResources, 'font-config.json'), JSON.stringify({
      uiFont: 'Vazirmatn',
      uiFontWeight: 500,
      uiFontSize: '19px',
    }));

    let insertedMain = null;
    let domReadyMain = null;
    const executedScripts = [];
    webContentsCreatedCb(null, {
      getType: () => 'window',
      getURL: () => 'https://127.0.0.1:65408/',
      getTitle: () => 'Antigravity',
      on: (ev, cb) => { if (ev === 'dom-ready') domReadyMain = cb; },
      insertCSS: async (c) => { insertedMain = c; return 'k1'; },
      removeInsertedCSS: async () => {},
      executeJavaScript: async (js) => {
        executedScripts.push(js);
        return undefined;
      },
    });
    await domReadyMain();
    await new Promise(r => setTimeout(r, 15));
    assert(insertedMain.includes("font-family: 'Vazirmatn'") && insertedMain.includes('font-weight: 500 !important;') && insertedMain.includes('font-size: 19px !important;'));
    assert.strictEqual(executedScripts.length, 1);

    const shell = { name: 'shell', width: 1216, height: 634, attrs: {} };
    const sidebar = { name: 'sidebar', width: 256, height: 634, attrs: {}, parentElement: shell };
    const chatColumn = { name: 'chatColumn', width: 960, height: 634, attrs: {}, parentElement: shell };
    const inputWrapper = { name: 'inputWrapper', width: 960, height: 124, attrs: {}, parentElement: chatColumn };
    const inputBox = { name: 'inputBox', width: 960, height: 118, attrs: {}, parentElement: inputWrapper };

    const makeEl = (obj) => {
      obj.getBoundingClientRect = () => ({ width: obj.width, height: obj.height });
      obj.contains = (other) => {
        let p = other;
        while (p) { if (p === obj) return true; p = p.parentElement; }
        return false;
      };
      obj.querySelector = () => null;
      obj.getAttribute = (k) => obj.attrs[k] || null;
      obj.setAttribute = (k, v) => { obj.attrs[k] = v; };
      return obj;
    };
    [shell, sidebar, chatColumn, inputWrapper, inputBox].forEach(makeEl);

    vm.runInNewContext(executedScripts[0], {
      window: {},
      document: {
        body: shell,
        documentElement: shell,
        querySelector: (sel) => (sel.includes('conversation-list-sidebar') ? sidebar : null),
        querySelectorAll: (sel) => (sel.includes('agent-input-box') ? [inputBox] : []),
      },
      setTimeout,
    });
    assert.strictEqual(chatColumn.attrs['data-ag-chat-pane'], '1');
    assert.strictEqual(shell.attrs['data-ag-chat-pane'], undefined);
    assert.strictEqual(sidebar.attrs['data-ag-chat-pane'], undefined);

    let insertedWebview = null;
    let domReadyWebview = null;
    webContentsCreatedCb(null, {
      getType: () => 'webview',
      getURL: () => 'vscode-webview://chat-agent/index.html',
      getTitle: () => 'cascade',
      on: (ev, cb) => { if (ev === 'dom-ready') domReadyWebview = cb; },
      insertCSS: async (c) => { insertedWebview = c; return 'k2'; },
      removeInsertedCSS: async () => {},
      executeJavaScript: async () => undefined,
    });
    await domReadyWebview();
    assert(insertedWebview.includes('*:not(h1)') && insertedWebview.includes('font-size: 19px !important;'));

    await packAsarDir(mockAppDir, mockAsar);

    execFileSync(process.execPath, [
      path.join(WORKSPACE, 'font-patcher.js'),
      '--asar', mockAsar,
      '--font=Estedad',
      '--weight=600',
      '--size=17',
      '--line-height=1.8',
      '--rtl=auto',
      '--no-input-rtl',
    ], { encoding: 'utf8' });

    const meta = JSON.parse(fs.readFileSync(path.join(mockResources, 'font-patch-meta.json'), 'utf8'));
    assert.strictEqual(meta.appVersion, pkg.version);
    assert.strictEqual(meta.schemaVersion, core.PATCH_SCHEMA_VERSION);
    assert.strictEqual(meta.patchedAsarSize, fs.statSync(mockAsar).size);

    const statusOut = execFileSync(process.execPath, [
      path.join(WORKSPACE, 'font-patcher.js'),
      '--asar', mockAsar,
      '--status',
    ], { encoding: 'utf8' });
    assert(statusOut.includes('weight 600') && statusOut.includes('line-height 1.8'));
    assert(statusOut.includes('Rast-chin goftogo (RTL): Auto'));
    assert(statusOut.includes('Rast-chin kadr-e chat (Input RTL): Khamoosh'));
    assert(statusOut.includes('Vaziat-e barname: Baste'));

    // Simulate Antigravity update overwriting app.asar
    fs.writeFileSync(path.join(mockAppDir, 'dist', 'main.js'), 'console.log("updated Antigravity build!");\n', 'utf8');
    await packAsarDir(mockAppDir, mockAsar);
    assert.strictEqual(core.getPatchStatus(mockAsar).asarUpdated, true);

    let installCalled = 0;
    const server = createAppServer({
      initialAsarPath: mockAsar,
      checkUpdateFn: async () => ({
        currentVersion: '1.9.2',
        latestVersion: '1.10.0',
        updateAvailable: true,
        status: 'update_available',
        releaseUrl: 'https://github.com/RahmanTabeshan/Antigravity-UI-Patcher/releases/tag/v1.10.0',
      }),
      installAsarFn: async () => { installCalled += 1; return { installed: true }; },
    });
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const port = server.address().port;

    try {
      const htmlRes = await requestHttp(port, 'GET', '/');
      assert.strictEqual(htmlRes.status, 200);
      assert(!htmlRes.text.includes('scopeSelect') && !htmlRes.text.includes('chatSelectorInput'));
      assert(htmlRes.text.includes('min(1024px, 100%)') && htmlRes.text.includes('class="main-grid"'));
      assert(htmlRes.text.includes('id="fontSize" lang="en" dir="ltr"'));
      assert(htmlRes.text.includes('data-conv-dir="auto"') && htmlRes.text.includes('data-input-dir="auto"'));
      assert(htmlRes.text.includes('lh-chip') && htmlRes.text.includes('resetToDefaults') && htmlRes.text.includes('openFontsFolder'));
      assert(htmlRes.text.includes('id="updateBadge"') && htmlRes.text.includes('id="btnCheckUpdate"') && htmlRes.text.includes('status-hint') && htmlRes.text.includes('id="pkgMissingBar"'));
      assert(htmlRes.text.includes('پیش‌نمایش گفتگو') && htmlRes.text.includes('به‌روزرسانی') && !htmlRes.text.includes('بازخوانی'));
      assert(htmlRes.text.includes('id="previewInput"') && htmlRes.text.includes('id="weightOptions"'));
      const scriptMatch = htmlRes.text.match(/<script>([\s\S]*?)<\/script>/);
      assert(scriptMatch, 'Expected inline script block');
      new vm.Script(scriptMatch[1]);

      const verApi = JSON.parse((await requestHttp(port, 'GET', '/api/version')).text);
      assert.strictEqual(verApi.appVersion, pkg.version);
      assert.strictEqual(verApi.schemaVersion, core.PATCH_SCHEMA_VERSION);

      const updateApi = JSON.parse((await requestHttp(port, 'GET', '/api/check-update')).text);
      assert.strictEqual(updateApi.status, 'update_available');
      assert.strictEqual(updateApi.latestVersion, '1.10.0');

      const installApi = JSON.parse((await requestHttp(port, 'POST', '/api/install-asar')).text);
      assert.strictEqual(installApi.success, true);
      assert.strictEqual(installCalled, 1);

      const statusApi = JSON.parse((await requestHttp(port, 'GET', '/api/status')).text);
      assert.strictEqual(statusApi.asarUpdated, true);
      assert.strictEqual(statusApi.antigravityRunning, false);
      assert.strictEqual(statusApi.config.chatRtl, 'auto');
      assert.strictEqual(statusApi.config.chatInputRtl, false);
      assert.strictEqual(statusApi.config.chatLineHeight, 1.8);
      assert.strictEqual(statusApi.config.uiFontWeight, 600);

      const rePatchRes = await requestHttp(port, 'POST', '/api/patch', { uiFont: 'Vazirmatn', uiFontWeight: 500, uiFontSize: '15px', chatLineHeight: 1.65, chatRtl: 'auto', chatInputRtl: 'auto' });
      assert.strictEqual(rePatchRes.status, 200);
      assert.strictEqual(JSON.parse(rePatchRes.text).status.patched, true);

      const saveRes = JSON.parse((await requestHttp(port, 'POST', '/api/save', { uiFont: 'Vazirmatn', uiFontWeight: 500, uiFontSize: '15px', chatLineHeight: 2, chatRtl: false, chatInputRtl: 'auto' })).text);
      assert.strictEqual(saveRes.config.chatInputRtl, 'auto');
      assert.strictEqual(saveRes.config.chatLineHeight, 2);
      assert.strictEqual(saveRes.config.uiFontWeight, 500);

      const guiRestore = await requestHttp(port, 'POST', '/api/restore');
      assert.strictEqual(guiRestore.status, 200);
    } finally {
      await new Promise(resolve => server.close(resolve));
    }
  } finally {
    fs.rmSync(tempResDir, { recursive: true, force: true });
  }
}

async function run() {
  testSemverAndVersionSync();
  testVbsScriptWindows11Safe();
  testProcessDetection();
  await testToolUpdateChecker();
  const entries = testFontsAndCssRules();
  await testInjectionCliAndGui(entries);
  console.log('ALL TESTS PASSED');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
