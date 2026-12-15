const IMPACT_ORDER = ['critical', 'serious', 'moderate', 'minor'];

type AxeRule = { id: string; impact?: string | null; tags: string[]; help: string; nodes: unknown[] };

// 'wcag143' -> '1.4.3'
const wcagCriteria = (tags: string[]) =>
    tags.filter(t => /^wcag\d{3,}$/.test(t))
        .map(t => t.replace(/^wcag(\d)(\d)(\d+)$/, '$1.$2.$3'))
        .join(', ');

/** In bảng tóm tắt kết quả axe: mỗi rule 1 dòng, sắp theo impact rồi số node. */
export function printAxeSummary(title: string, rules: AxeRule[]) {
    const totalNodes = rules.reduce((sum, r) => sum + r.nodes.length, 0);
    console.log(`\n=== ${title}: ${rules.length} rule, ${totalNodes} node ===`);
    if (rules.length === 0) return;

    const rows = [...rules]
        .sort((a, b) => IMPACT_ORDER.indexOf(a.impact ?? '') - IMPACT_ORDER.indexOf(b.impact ?? '')
            || b.nodes.length - a.nodes.length)
        .map(r => ({
            impact: r.impact ?? '',
            rule: r.id,
            wcag: wcagCriteria(r.tags),
            nodes: r.nodes.length,
            help: r.help,
        }));
    console.table(rows);
}

/** Lọc bỏ lỗi đã biết khỏi kết quả SAU KHI axe quét xong (khác axeBuilder.disableRules: axe không chạy rule đó). */
export function excludeKnownIssues(rules: AxeRule[], ruleIds: string[]) {
    return rules.filter(r => !ruleIds.includes(r.id));
}


