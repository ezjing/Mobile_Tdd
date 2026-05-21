/** @implements {import('@playwright/test/reporter').Reporter} */
class PlaywrightFailureMarkdownReporter {
  constructor(options = {}) {
    this.outputFile =
      options.outputFile || 'src/Mobile_Tdd/reports/e2e-failure-report.md';
    this.failures = [];
  }

  onTestEnd(test, result) {
    if (result.status === 'passed' || result.status === 'skipped') return;

    const errors = (result.errors || []).map((e) => e.message || String(e));
    this.failures.push({
      title: test.titlePath().join(' › '),
      status: result.status,
      errors,
    });
  }

  async onEnd() {
    if (this.failures.length === 0) return;

    const fs = require('fs');
    const path = require('path');
    const dir = path.dirname(this.outputFile);
    fs.mkdirSync(dir, { recursive: true });

    const lines = [
      '# E2E 실패 리포트',
      '',
      `생성 시각: ${new Date().toISOString()}`,
      '',
      ...this.failures.flatMap((f) => [
        `## ${f.title}`,
        '',
        `- 상태: \`${f.status}\``,
        '',
        ...f.errors.map((msg) => `\`\`\`\n${msg}\n\`\`\``),
        '',
      ]),
    ];

    fs.writeFileSync(this.outputFile, lines.join('\n'), 'utf8');
  }
}

module.exports = PlaywrightFailureMarkdownReporter;
