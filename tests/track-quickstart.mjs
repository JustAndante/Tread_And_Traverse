import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {startPreview} from '../scripts/preview.mjs';

const require = createRequire(import.meta.url);
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
// Exercise the published reader, without the separate local editing toolbar.
const {server, base} = await startPreview(0, {editable: false});
const browser = await chromium.launch({headless: true, ...(process.platform === 'win32' ? {channel: process.env.PLAYWRIGHT_CHANNEL || 'msedge'} : {})});
const page = await browser.newPage({viewport: {width: 1440, height: 1000}, reducedMotion: 'reduce'});
const report = {checks: [], errors: [], passed: false};
page.on('pageerror', error => report.errors.push(error.message));
fs.mkdirSync('test-results/track-quickstart', {recursive: true});

try {
  for (const lang of ['ru', 'en']) {
    const url = `${base}/docs/track-physics-solver.${lang}.html`;
    await page.setViewportSize({width: 1440, height: 1000});
    await page.goto(url, {waitUntil: 'load'});
    const article = page.locator('[data-doc-article]');
    assert.equal(await page.locator('.local-editor').count(), 0, 'publication preview must not inject editing controls');
    const text = await article.innerText();
    assert.equal(await article.locator('h1').innerText(), lang === 'ru' ? 'Обзор' : 'Overview', `${lang}: introductory page is still labelled as a quick start`);
    if (lang === 'ru') {
      assert(text.includes('физики машины'), 'ru: physics scope wording is missing');
      assert(!/теоретически|другой транспортной системой|Компоненты гусеницы|Solver рассчитывает|DefaultInput.ini|DefaultEngine.ini|VehicleMesh/.test(text), 'ru: architecture/configuration or speculative compatibility returned to the content tour');
      for (const asset of ['SK_PanzerIV', 'S_PanzerIV', 'ABP_PanzerIV', 'P_PanzerIV', 'SM_Track', 'SM_Connector', 'SM_DemoHull', 'VehicleDemo', 'IMC_TrackDemo']) assert(text.includes(asset), `ru: missing delivered asset ${asset}`);
      for (const type of ['Skeletal Mesh', 'Skeleton', 'Animation Blueprint', 'Physics Asset', 'Static Mesh', 'Input Mapping Context']) assert(text.includes(type), `ru: missing asset type ${type}`);
      assert.deepEqual(await article.locator('[data-unreal-shot]').evaluateAll(items => items.map(item => item.dataset.unrealShot)), ['reader-content-browser','five-show-plugin-content', 'five-panzer-assets', 'five-panzer-mesh-isometric', 'five-panzer-isometric', 'reader-shared-meshes', 'five-mesh-track-isometric', 'five-mesh-connector-isometric', 'five-mesh-t80hull-isometric', 'five-input-assets', 'five-level-isometric'], 'ru: native content tour captures are incomplete');
    } else {
      assert(text.includes('do not need to edit the spline by hand'), 'en: the automated result is unclear');
      for (const prerequisite of ['Skeletal Mesh', 'Physics Asset', 'Anim Blueprint', 'Chaos Vehicle']) assert(text.includes(prerequisite), `en: author-written prerequisites lost: ${prerequisite}`);
      assert(text.includes('another vehicle system'), 'en: unchanged compatibility note is missing');
      for (const bp of ['BP_T34', 'BP_PanzerIV', 'BP_Panther', 'BP_Churchill', 'BP_Sherman']) assert(text.includes(bp), `en: five-layout overview is missing ${bp}`);
      assert.equal(await article.locator('table tbody tr').count(), 5, 'en: five-layout overview is incomplete');
      assert(text.includes('Solver') && text.includes('Builder'), 'en: component roles are missing');
      for (const detail of ['BP_TrackVehicle_Master', 'IMC_TrackDemo', 'Enhanced Input', 'BP_LayoutPlayerController', 'BP_LayoutGameMode', 'VehicleMesh']) assert(text.includes(detail), `en: overview is missing demo architecture: ${detail}`);
      assert.equal(await article.locator('[data-unreal-shot]').count(), 0, 'en: unrequested image change');
    }
    const headings = await article.locator('h2').evaluateAll(items => items.map(item => item.id));
    assert.deepEqual(headings, lang === 'ru' ? ['system', 'examples', 'demo-setup', 'input-assets', 'other-assets', 'own-vehicle'] : ['system', 'examples', 'demo-setup', 'own-vehicle'], `${lang}: overview anchors changed`);
    assert(!text.includes('ECC_GameTraceChannel1'), `${lang}: demo-only Config leaked into the own-rig path`);
    assert(!text.includes('+AxisMappings') && !text.includes('+Profiles') && !text.includes('VehicleChassis'), `${lang}: obsolete project configuration returned in overview`);
    assert(!/T[‑-]80|Т[‑-]80/.test(text), `${lang}: obsolete T-80 route`);
    for(const route of ['track-demo-play','track-five-examples','track-manual-integration']){
      assert(await article.locator(`a[href$="${route}.${lang}.html"]`).count()>0,`${lang}: ${route} route is not linked`);
    }
    assert.equal(await article.locator('.unreal-shot__hint').count(), 0);
    assert.equal(await article.locator('.track-hero img').count(), 0);
    assert.equal(await article.locator('[data-unreal-shot^="t80-"]').count(), 0);
    assert.equal(await page.locator(`[data-product-sidebar] a[href$="track-manual-integration.${lang}.html"]`).count(), 1);
    assert.equal(await page.locator(`[data-product-sidebar] a[href$="track-demo-play.${lang}.html"]`).count(), 1);
    assert.equal(await page.locator(`[data-product-sidebar] a[href$="track-five-examples.${lang}.html"]`).count(), 1);
    assert.equal(await page.locator(`[data-product-sidebar] a[href$="track-chaos-vehicle.${lang}.html"]`).count(), 1);
    const groups = page.locator('.product-nav > details.product-nav__group');
    assert.equal(await groups.count(), 5, `${lang}: expected the five navigation branches`);
    assert.equal(await groups.nth(0).getAttribute('open'), '', `${lang}: the current branch should be expanded`);
    assert.equal(await groups.nth(1).getAttribute('open'), '', `${lang}: the navigation tree should show available pages`);
    await groups.nth(1).locator('summary').click();
    assert.equal(await groups.nth(1).getAttribute('open'), null, `${lang}: navigation branch cannot collapse`);
    assert.equal(await page.locator('.site-nav__primary a[href="https://www.fab.com/sellers/Andante%20Project"]').count(), 1, `${lang}: Fab seller link is missing from the header`);
    assert.equal(await page.locator('.site-footer__group a[href="https://www.fab.com/sellers/Andante%20Project"]').count(), 1, `${lang}: Fab seller link is missing from the footer`);
    assert.equal(await page.locator('.site-more a[href="https://www.artstation.com/andante_project"]').count(), 1, `${lang}: ArtStation link is missing`);
    const globalSearch = page.locator('[data-site-search-input]');
    await globalSearch.fill('Vehicle Weapon System');
    await page.locator('[data-site-search-results] a').first().waitFor({state: 'visible'});
    assert((await page.locator('[data-site-search-results] a').first().getAttribute('href')).includes('vehicle-weapon'), `${lang}: global search does not reach the other product`);
    await page.screenshot({path: `test-results/track-quickstart/${lang}-global-search.png`});
    await globalSearch.press('Escape');
    assert.equal(await globalSearch.getAttribute('aria-expanded'), 'false', `${lang}: global search does not close`);
    const more = page.locator('.site-nav__end .site-more');
    await more.locator('summary').click();
    assert.equal(await more.getAttribute('open'), '', `${lang}: More menu does not open`);
    await page.locator('[data-doc-article] h1').click();
    assert.equal(await more.getAttribute('open'), null, `${lang}: More menu does not close outside`);

    for (const target of ['track-five-examples', 'track-demo-play', 'track-manual-integration', 'track-chaos-vehicle']) {
      await page.goto(`${base}/docs/${target}.${lang}.html`, {waitUntil: 'load'});
      assert.equal(await page.locator('[data-doc-article] h1').count(), 1, `${lang}: ${target} missing`);
      if (target === 'track-five-examples') {
        const examples = page.locator('[data-doc-article]');
        assert.deepEqual(await examples.locator('h2').evaluateAll(items => items.map(item => item.id)), lang === 'ru' ? ['shared','panzer-iv','t34','panther','churchill','sherman','reuse'] : ['shared','t34','panzer-iv','panther','churchill','sherman','setup','reuse'], `${lang}: not all five layouts are explained individually`);
        assert.equal(await examples.locator('table').count(), 0, `${lang}: redundant five-layout table returned`);
        const placements = await examples.locator('[data-unreal-shot]').evaluateAll(figures => figures.map(figure => {
          let start = figure, node;
          while (start && !start.matches('[data-doc-article]')) {
            node = start.previousElementSibling;
            while (node && node.tagName !== 'H2') node = node.previousElementSibling;
            if (node) break;
            start = start.parentElement;
          }
          return [node?.id, figure.dataset.unrealShot];
        }));
        const expectedPlacements = [
          ['shared', 'five-browser-master'],
          ['shared', 'reader-panzer-quality-context'],
          ['t34', 'five-layout-t34'],
          ['panzer-iv', 'five-layout-panzer-iv'],
          ['panther', 'five-layout-panther'],
          ['churchill', 'five-layout-churchill'],
          ['sherman', 'five-layout-sherman'],
          ['setup', 'five-master-components']
        ];
        if (lang === 'ru') {
          for (const [section, slug] of [['t34','t34'],['panzer-iv','panzer'],['panther','panther'],['churchill','churchill'],['sherman','sherman']]) {
            const at=expectedPlacements.findIndex(p=>p[0]===section);
            expectedPlacements.splice(at+1,0,[section,'reader-debug-'+slug]);
          }
          expectedPlacements.splice(0,expectedPlacements.length,...expectedPlacements.filter(p=>p[0]!=='setup'));
          const order = ['shared','panzer-iv','t34','panther','churchill','sherman'];
          expectedPlacements.sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]));
          assert.equal(await examples.locator('.track-example-parameters > ol > li > ul').count(),20,'ru: four nested parameter groups per vehicle');
          assert.equal(await examples.locator('.unreal-shot__callout').count(),0,'ru: detailed setup annotations belong in Own Pawn');
        }
        assert.deepEqual(placements, expectedPlacements, `${lang}: exterior views and shared component screenshots are misplaced`);
        for (const id of (lang === 'ru' ? [] : ['t34','panzer-iv','panther','churchill','sherman'])) {
          assert.equal(await examples.locator(`h2#${id} + p + ul > li`).count(), 3, `${lang}: ${id} is not described in the same three-point format`);
        }
        for (const bp of ['BP_T34', 'BP_PanzerIV', 'BP_Panther', 'BP_Churchill', 'BP_Sherman']) assert((await examples.innerText()).includes(bp), `${lang}: missing ${bp}`);
        if (lang === 'ru') {
          assert.equal(await examples.locator('a#demo-setup').count(), 1, 'ru: retain legacy anchor without repair-history prose');
          for (const detail of ['IMC_TrackDemo', 'BP_LayoutGameMode', 'BP_LayoutPlayerController', 'DefaultInput.ini', 'DefaultEngine.ini']) assert(!(await examples.innerText()).includes(detail), `ru: implementation history returned: ${detail}`);
          for (const label of ['Road Wheels', 'Top Rollers', 'Front End Wheel Wrap Radius', 'Rear Drive Wheel Wrap Radius']) assert((await examples.innerText()).includes(label), `ru: missing bilingual group ${label}`);
        }
        for (const chapter of (lang === 'ru' ? ['track-manual-integration'] : ['track-manual-integration', 'track-own-pawn-solver', 'track-own-pawn-builder'])) {
          assert(await examples.locator(`a[href$="${chapter}.${lang}.html"]`).count() > 0, `${lang}: example overview must link to ${chapter}`);
        }
        for (const chapter of ['track-manual-integration', 'track-own-pawn-solver', 'track-own-pawn-builder']) {
          assert.equal(await page.locator(`[data-product-sidebar] a[href$="${chapter}.${lang}.html"]`).count(), 1, `${lang}: sidebar must expose ${chapter}`);
        }
      }
      if (target === 'track-demo-play') {
        const demoArticle = page.locator('[data-doc-article]');
        const demo = await demoArticle.textContent();
        assert.deepEqual(await demoArticle.locator('h2').evaluateAll(items => items.map(item => item.id)), ['install', 'open-map', 'play'], `${lang}: demo launch should contain only installation, map and controls`);
        for (const detail of ['IMC_TrackDemo', 'BP_LayoutGameMode', 'BP_LayoutPlayerController', 'VehicleMesh', 'DefaultInput.ini', 'DefaultEngine.ini']) assert(!demo.includes(detail), `${lang}: overview-only detail returned to demo launch: ${detail}`);
        const setupPage = lang === 'ru' ? 'track-five-examples' : 'track-physics-solver';
        if (lang === 'en') assert.equal(await demoArticle.locator(`#project-config a[href$="${setupPage}.${lang}.html#demo-setup"]`).count(), 1, 'en: preserve existing setup route');
        else assert.equal(await demoArticle.locator('#project-config').innerText(), '', 'ru: collision instructions must not return');
        assert(!demo.includes('ECC_GameTraceChannel1') && !demo.includes('VehicleChassis') && !demo.includes('+DefaultChannelResponses') && !demo.includes('+Profiles'), `${lang}: manual collision setup returned`);
        assert(!demo.includes('+AxisMappings') && !demo.includes('+ActionMappings'), `${lang}: legacy input setup returned`);
        assert(demo.includes('Fab Library') && demo.includes('Install to Engine'), `${lang}: Fab installation route is missing`);
        assert.equal(await demoArticle.locator('details').count(), 0, `${lang}: obsolete configuration snippets returned`);
        assert(!demo.includes('HUD должен') && !demo.includes('The HUD should') && !demo.includes('GameMode Override'), `${lang}: redundant demo checks returned`);
        assert.equal(await page.locator('[data-unreal-shot="five-browser-map"]').count(), 1);
        assert.equal(await page.locator('[data-unreal-shot="five-demo-current-ui"]').count(), 1);
        assert.equal(await page.locator('[data-unreal-shot="five-show-plugin-content"]').count(), 1);
      }
      if (target === 'track-manual-integration') {
        const manual = page.locator('[data-doc-article]');
        const images = await manual.locator('[data-unreal-shot]').evaluateAll(items => items.map(item => item.dataset.unrealShot));
        const preparationImages = ['reader-panzer-mesh-physics-context', 'reader-panzer-wheel-road-current', 'reader-panzer-wheel-front-current', 'reader-panzer-wheel-rear-current', 'reader-panzer-wheel-array-current', 'chaos-wheel-controller', 'reader-panzer-animation-context', 'chaos-mesh-pose-tick', 'five-master-components'];
        assert.deepEqual(images, [...(lang === 'ru' ? ['reader-plugin-chaos-vehicles', 'reader-plugin-enhanced-input'] : []), ...preparationImages], `${lang}: preparation needs the three physical-wheel classes, complete array and animation examples`);
        const wheelReference = lang === 'ru' ? 'bone-hierarchy' : 'verify-the-radii';
        assert(await manual.locator(`a[href$="track-wheel-shape.${lang}.html#${wheelReference}"]`).count() >= 1, `${lang}: missing detailed wheel reference`);
        const manualText = await manual.innerText();
        for (const detail of ['VehicleMovementComp', 'BP_Wheel_PanzerIV', 'BP_PanzerIV_Bogies_EndWheel_Front', 'BP_PanzerIV_Bogies_EndWheel_Rear', 'Wheel Class', 'Bone Name', 'VehicleAnimationInstance', 'Wheel Controller', 'Always Tick Pose and Refresh Bones']) assert(manualText.includes(detail), `${lang}: missing preparation detail ${detail}`);
        assert.equal(await manual.locator('.page-nav a[href$="track-own-pawn-solver.' + lang + '.html"]').count(), 1, `${lang}: preparation must continue to the Solver chapter`);
        for (const component of (lang==='ru'?['TrackSpline_L','TrackSolver_L','TrackBuilder_L']:['TrackSpline_L', 'TrackSpline_R', 'TrackLinks_ISM_L', 'TrackLinks_ISM_R'])) assert(manualText.includes(component), `${lang}: missing explicit side-specific component ${component}`);
        if (lang === 'ru') {
          assert(!/вручную настроены|выключите Build Links On BeginPlay/.test(manualText), 'ru: obsolete manual-startup prose returned');
          assert(manualText.includes('обязательная зависимость'), 'ru: required Chaos dependency must be explicit');
        }
        if (lang === 'ru') assert(!/\bриг|не заменяет|не копируйте/i.test(manualText), 'RU: vague rig terms or redundant contrasts returned');
      }
    }

    await page.setViewportSize({width: 1287, height: 1000});
    await page.goto(`${base}/docs/track-five-examples.${lang}.html`, {waitUntil: 'load'});
    assert.equal(await page.locator('[data-doc-sidebar]').getAttribute('open'), '', `${lang}: visible desktop outline is collapsed at 1287px`);
    const outlineAnchors = await page.locator('[data-doc-outline] a').evaluateAll(links => links.map(link => new URL(link.href).hash));
    const sectionAnchors = await page.locator('[data-doc-article] h2[id], [data-doc-article] h3[id]').evaluateAll(headings => headings.map(heading => '#' + heading.id));
    assert.deepEqual(outlineAnchors, sectionAnchors, `${lang}: outline must follow the current example and runtime-quality sections`);
    assert((await page.locator('[data-doc-outline] > a:visible, [data-doc-outline] > details > summary:visible').count()) >= 7, `${lang}: desktop outline is collapsed at 1287px`);
    const outlineStart = await page.locator('.doc-sidebar').evaluate(element => element.getBoundingClientRect().top);
    assert(outlineStart >= 120 && outlineStart <= 175, `${lang}: outline begins too far below the article (${outlineStart}px)`);
    await page.evaluate(() => window.scrollTo({top: 900, behavior: 'instant'}));
    const outlineScrolled = await page.locator('.doc-sidebar').evaluate(element => ({
      top: element.getBoundingClientRect().top,
      position: getComputedStyle(element).position
    }));
    assert(outlineScrolled.position === 'sticky' && outlineScrolled.top >= 95 && outlineScrolled.top <= 120, `${lang}: outline does not stay under the header while scrolling ${JSON.stringify(outlineScrolled)}`);
    await page.goto(url, {waitUntil: 'load'});
    const overviewLayout = await page.evaluate(() => ({
      noOutline: document.querySelector('.reference-shell').classList.contains('has-no-outline'),
      articleWidth: document.querySelector('.doc-article').getBoundingClientRect().width,
      shellWidth: document.querySelector('.reference-shell').getBoundingClientRect().width
    }));
    assert(!overviewLayout.noOutline && overviewLayout.articleWidth < overviewLayout.shellWidth, `${lang}: overview needs its four-section outline ${JSON.stringify(overviewLayout)}`);
    assert.equal(await page.locator('[data-doc-outline] a:visible').count(), lang === 'ru' ? 6 : 4, `${lang}: overview outline is incomplete`);

    for (const width of [1590, 1440, 1360, 1280, 1185, 1153, 1024, 930, 390]) {
      await page.setViewportSize({width, height: width === 390 ? 844 : 1000});
      await page.goto(url, {waitUntil: 'load'});
      await page.locator('[data-unreal-shot] img').evaluateAll(images => Promise.all(images.map(async image => {
        image.loading = 'eager';
        await image.decode();
      })));
      const geometry = await page.evaluate(() => ({
        pageWidth: document.documentElement.scrollWidth,
        overflowing: [...document.querySelectorAll('main *')].filter(element => element.getBoundingClientRect().right > innerWidth + 1).slice(0, 12).map(element => ({tag: element.tagName, className: element.className, right: element.getBoundingClientRect().right})),
        images: [...document.querySelectorAll('[data-unreal-shot] img')].map(image => ({
          loaded: image.naturalWidth > 0,
          right: image.getBoundingClientRect().right
        })),
        nav: document.querySelector('.site-nav').getBoundingClientRect().toJSON(),
        brand: document.querySelector('.site-brand').getBoundingClientRect().toJSON(),
        brandCopyVisible: getComputedStyle(document.querySelector('.site-brand__copy')).display !== 'none',
        navItems: [...document.querySelectorAll('.site-nav__primary,.site-search,.site-nav__end')].filter(element => getComputedStyle(element).display !== 'none').map(element => element.getBoundingClientRect().toJSON()),
        breadcrumb: (() => {
          const range = document.createRange();
          range.selectNodeContents(document.querySelector('.doc-breadcrumb'));
          return range.getBoundingClientRect().toJSON();
        })()
      }));
      assert(geometry.pageWidth <= width && geometry.images.every(image => image.loaded && image.right <= width + 1), `${lang} ${width}: overflow or missing image ${JSON.stringify(geometry)}`);
      if (width > 928) {
        assert(geometry.brand.right < geometry.navItems[0].left && geometry.navItems.every((item, index) => index === 0 || geometry.navItems[index - 1].right <= item.left + 1), `${lang} ${width}: header items overlap ${JSON.stringify(geometry)}`);
      }
      if (width === 1024) {
        assert(geometry.brandCopyVisible, `${lang}: the full brand lockup should remain visible at tablet width`);
      }
      if (width > 1184) {
        assert(geometry.breadcrumb.right < geometry.nav.left || geometry.breadcrumb.bottom < geometry.nav.top || geometry.nav.bottom < geometry.breadcrumb.top, `${lang} ${width}: navigation overlaps breadcrumb ${JSON.stringify({nav: geometry.nav, breadcrumb: geometry.breadcrumb})}`);
      }
      const screenshot = `test-results/track-quickstart/${lang}-${width}.png`;
      await page.screenshot({path: screenshot, fullPage: true});
      await page.screenshot({path: `test-results/track-quickstart/${lang}-${width}-viewport.png`});
      if (width === 1360) {
        await article.locator('#examples').scrollIntoViewIfNeeded();
        await page.screenshot({path: `test-results/track-quickstart/${lang}-1360-examples-viewport.png`});
        await page.evaluate(() => window.scrollTo({top: 0, behavior: 'instant'}));
        const reading = await page.evaluate(() => {
          const article = document.querySelector('[data-doc-article]');
          const lead = article.querySelector('.track-guide-lead');
          const toc = document.querySelector('.doc-sidebar');
          const style = getComputedStyle(lead);
          return {
            headingTop: article.querySelector('h1').getBoundingClientRect().top,
            lineHeight: parseFloat(style.lineHeight),
            tocTop: toc.getBoundingClientRect().top
          };
        });
        assert(reading.headingTop > 115 && reading.headingTop < 200 && reading.lineHeight >= 25, `${lang}: reading layout is too compressed ${JSON.stringify(reading)}`);
        await page.evaluate(() => window.scrollTo({top: 650, behavior: 'instant'}));
        const scrolled = await page.evaluate(() => ({
          brandTop: document.querySelector('.site-brand').getBoundingClientRect().top,
          navBottom: document.querySelector('.site-nav').getBoundingClientRect().bottom,
          headerBottom: document.querySelector('.site-header').getBoundingClientRect().bottom,
          headerBlur: getComputedStyle(document.querySelector('.site-header')).backdropFilter,
          sidebarBorder: getComputedStyle(document.querySelector('.product-sidebar')).borderRightWidth,
          childIndent: document.querySelector('.product-nav__children > a').getBoundingClientRect().left - document.querySelector('.product-nav__group > summary').getBoundingClientRect().left
        }));
        assert(scrolled.brandTop >= 0 && scrolled.brandTop < 24 && scrolled.navBottom > 0 && scrolled.headerBottom > 70 && scrolled.headerBlur.includes('blur(') && scrolled.sidebarBorder === '0px' && scrolled.childIndent > 20, `${lang}: reading chrome or navigation hierarchy is broken ${JSON.stringify(scrolled)}`);
        await page.screenshot({path: `test-results/track-quickstart/${lang}-1360-scrolled-viewport.png`});
      }
      report.checks.push({lang, width, screenshot, status: 'PASS'});
    }
    const mobileMore = page.locator('.site-nav__end .site-more');
    await mobileMore.locator('summary').click();
    await mobileMore.locator('[data-site-search-open]').click();
    assert.equal(await page.locator('.site-search.is-open').count(), 1, `${lang}: mobile global search does not open`);
    await page.locator('[data-site-search-input]').fill('Vehicle Weapon System');
    await page.locator('[data-site-search-results] a').first().waitFor({state: 'visible'});
    await page.locator('[data-site-search-input]').press('Escape');
    assert.equal(await page.locator('.site-search.is-open').count(), 0, `${lang}: mobile global search does not close`);
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark', `${lang}: Track guide should open in dark theme`);
    await page.locator('[data-theme-toggle]').click();
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light', `${lang}: light theme toggle failed`);
    await page.setViewportSize({width: 1360, height: 1000});
    await page.screenshot({path: `test-results/track-quickstart/${lang}-1360-light-viewport.png`});
    await page.reload({waitUntil: 'load'});
    assert.equal(await page.locator('html').getAttribute('data-theme'), 'light', `${lang}: light theme was not retained`);
    await page.locator('[data-theme-toggle]').click();
    for (const width of [1590, 390]) {
      await page.setViewportSize({width, height: width === 390 ? 844 : 1000});
      await page.goto(url, {waitUntil: 'load'});
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const footerCoversRail = await page.evaluate(() => Boolean(document.elementFromPoint(20, innerHeight - 100)?.closest('.site-footer')));
      assert(footerCoversRail, `${lang} ${width}: footer is covered by the fixed sidebar`);
      await page.screenshot({path: `test-results/track-quickstart/${lang}-${width}-footer.png`});
      await page.locator('.site-footer__top').click();
      await page.waitForFunction(() => scrollY < 5);
    }
  }
  assert.deepEqual(report.errors, []);
  report.passed = true;
} finally {
  fs.writeFileSync('test-results/track-quickstart.json', JSON.stringify(report, null, 2) + '\n');
  await browser.close();
  server.close();
}
console.log(JSON.stringify({checks: report.checks.length, errors: report.errors, passed: report.passed}));
