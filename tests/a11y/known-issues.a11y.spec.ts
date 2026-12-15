import { test, expect } from '../../fixtures/pages';
import { excludeKnownIssues, printAxeSummary } from '../../utils/a11y';

// Các lỗi đã biết (đã log bug): rule -> số node đang lỗi trên toàn trang.
// Dev fix bớt lỗi thì giảm số / xóa dòng tương ứng.
const BASELINE: Record<string, number> = {
    'aria-allowed-attr': 1,
    'aria-prohibited-attr': 1,
    'button-name': 2,
    'color-contrast': 6,
    'frame-title': 1,
    'html-has-lang': 1,
    'image-alt': 4,
    'link-in-text-block': 1,
    'link-name': 8,
    'select-name': 2,
    'target-size': 31,
};
const KNOWN_ISSUES = Object.keys(BASELINE);

// JSON đầy đủ (gồm từng node) xem trong HTML report, mục Attachments
async function attachAxeResults(name: string, results: { violations: unknown[]; incomplete: unknown[] }) {
    await test.info().attach(name, {
        body: JSON.stringify({ violations: results.violations, incomplete: results.incomplete }, null, 2),
        contentType: 'application/json',
    });
}

// Trang demo load chậm (có lúc gần 60s) nên timeout mặc định 30s không đủ
test.describe.configure({ timeout: 120_000 });

test.beforeEach(async ({ page }) => {
    await page.goto('https://dequeuniversity.com/demo/mars/');
});

// Cách A có 2 biến thể, so sánh 2 attachment "axe-results-..." trong HTML report:
// cách nào vẫn giữ đủ thông tin về lỗi đã biết?

test('Cách A1 - quét đủ rule, lọc lỗi đã biết, chỉ fail khi có rule mới', async ({ axeBuilder }) => {
    const results = await axeBuilder.analyze();
    await attachAxeResults('axe-results-filter', results);

    const known = results.violations.filter(v => KNOWN_ISSUES.includes(v.id));
    const newViolations = excludeKnownIssues(results.violations, KNOWN_ISSUES);

    // Ghi các lỗi đã biết vào report (hiện trong HTML report, mục Annotations)
    for (const v of known) {
        test.info().annotations.push({
            type: 'known-issue',
            description: `${v.id} – ${v.nodes.length} node – ${v.help}`,
        });
    }

    printAxeSummary('KNOWN ISSUES (đã log bug)', known);
    printAxeSummary('NEW VIOLATIONS', newViolations);

    // So sánh danh sách id để khi fail, message ngắn gọn dễ đọc
    expect(newViolations.map(v => v.id)).toEqual([]);
});

test('Cách A2 - disableRules: axe không chạy các rule đã biết', async ({ axeBuilder }) => {
    const results = await axeBuilder.disableRules(KNOWN_ISSUES).analyze();
    await attachAxeResults('axe-results-disableRules', results);

    printAxeSummary('VIOLATIONS (disableRules)', results.violations);
    expect(results.violations.map(v => v.id)).toEqual([]);
});

test('Cách B - exclude: bỏ qua vùng video YouTube', async ({ axeBuilder }) => {
    // Player YouTube là của bên thứ ba, mình không sửa được. 2 rule này chỉ lỗi trong vùng đó.
    const VIDEO = '#video-box';
    const VIDEO_ONLY_RULES = ['aria-allowed-attr', 'aria-prohibited-attr'];

    // Quét cả trang trước, để chắc 2 rule này có lỗi thật khi chưa exclude
    const fullPage = await axeBuilder.analyze();
    expect(fullPage.violations.map(v => v.id)).toEqual(expect.arrayContaining(VIDEO_ONLY_RULES));

    const results = await axeBuilder.exclude(VIDEO).analyze();
    await attachAxeResults('axe-results-exclude', results);
    printAxeSummary(`VIOLATIONS (exclude ${VIDEO})`, results.violations);

    const ruleIds = results.violations.map(v => v.id);
    for (const rule of VIDEO_ONLY_RULES) {
        expect(ruleIds).not.toContain(rule);
    }
    // Phần còn lại của trang vẫn được quét
    expect(ruleIds).toContain('image-alt');
});

test('Cách C - test.fail: giữ nguyên expect, đánh dấu test đang fail vì bug', async ({ axeBuilder }) => {
    const results = await axeBuilder.analyze();
    await attachAxeResults('axe-results-test-fail', results);

    // Đặt ngay trước expect: nếu trang không load được hay axe lỗi thì test vẫn đỏ.
    // Khi dev fix hết lỗi, test sẽ đỏ ("Expected to fail, but passed") -> xóa dòng này.
    test.fail(true, 'BUG-xxx: trang Mars còn lỗi accessibility đã biết');
    expect(results.violations).toEqual([]);
});

test('Cách D - baseline: số node lỗi của từng rule không đổi', async ({ axeBuilder,browserName  }) => {
    test.skip(browserName !== 'chromium', 'Baseline chỉ đo trên chromium');
    const results = await axeBuilder.analyze();
    await attachAxeResults('axe-results-baseline', results);

    const actual = Object.fromEntries(results.violations.map(v => [v.id, v.nodes.length]));
    expect(actual).toEqual(BASELINE);
    const { 'target-size': targetSize, ...stable } = actual;
    const { 'target-size': _, ...stableBaseline } = BASELINE;
    expect(stable).toEqual(stableBaseline);
    expect(targetSize).toBeGreaterThan(0);
});
