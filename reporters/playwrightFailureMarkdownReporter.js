const fs = require('fs');
const path = require('path');

const DEFAULT_OUTPUT = path.join(
  process.cwd(),
  'src/Mobile_Tdd/reports/e2e-failure-report.md'
);

class PlaywrightFailureMarkdownReporter {
  constructor(options = {}) {
    this.outputFile = options.outputFile
      ? path.resolve(process.cwd(), options.outputFile)
      : DEFAULT_OUTPUT;
    this.failures = [];
  }

  onTestEnd(test, result) {
    if (result.status !== 'failed' && result.status !== 'timedOut') return;

    this.failures.push({
      title: test.title,
      file: test.location?.file,
      line: test.location?.line,
      project: test.parent?.project()?.name,
      status: result.status,
      durationMs: result.duration,
      error: result.error?.message || result.error?.value || '',
      attachments: (result.attachments || []).map((item) => ({
        name: item.name,
        path: item.path,
        contentType: item.contentType,
      })),
    });
  }

  onEnd(result) {
    const hasFailure = this.failures.length > 0 || result.status !== 'passed';

    if (!hasFailure) {
      if (fs.existsSync(this.outputFile)) {
        fs.unlinkSync(this.outputFile);
      }
      return;
    }

    const lines = [
      '# E2E(Playwright) 테스트 실패 리포트',
      '',
      `- **실행 시각**: ${new Date().toISOString()}`,
      `- **전체 상태**: ${result.status}`,
      `- **실패 Test**: ${this.failures.length}`,
      '',
      '## 실패 분류 (수동 체크)',
      '',
      '- [ ] 테스트 문제 (셀렉터/타이밍/환경 변수)',
      '- [ ] 제품 코드 문제 (UI·API 동작 버그)',
      '- [ ] 환경 문제 (dev 서버, 네트워크, 브라우저)',
      '',
      '## 산출물 위치',
      '',
      '| 유형 | 경로 |',
      '| --- | --- |',
      '| HTML 리포트 | `src/Mobile_Tdd/playwright-report/` |',
      '| 스크린샷·비디오·trace | `src/Mobile_Tdd/test-results/` |',
      '',
      '```bash',
      'npm run test:e2e:report   # HTML 리포트 브라우저에서 열기',
      '```',
      '',
      '## 실패 상세',
      '',
    ];

    if (this.failures.length === 0) {
      lines.push('_(개별 테스트 실패 정보 없음 — 설정/글로벌 오류 가능)_');
      lines.push('');
    }

    for (const failure of this.failures) {
      const location = failure.file
        ? `\`${path.relative(process.cwd(), failure.file)}:${failure.line}\``
        : '_(위치 없음)_';

      lines.push(`### ${failure.title}`);
      lines.push('');
      lines.push(`- **프로젝트**: ${failure.project || '-'}`);
      lines.push(`- **파일**: ${location}`);
      lines.push(`- **상태**: ${failure.status}`);
      lines.push(`- **소요(ms)**: ${failure.durationMs ?? '-'}`);
      lines.push('');

      if (failure.error) {
        lines.push('```text');
        lines.push(failure.error);
        lines.push('```');
        lines.push('');
      }

      if (failure.attachments.length > 0) {
        lines.push('**첨부 파일**');
        lines.push('');
        for (const attachment of failure.attachments) {
          const attachmentPath = attachment.path
            ? path.relative(process.cwd(), attachment.path)
            : attachment.name;
          lines.push(`- ${attachment.name}: \`${attachmentPath}\``);
        }
        lines.push('');
      }
    }

    lines.push('## 다음 액션');
    lines.push('');
    lines.push('1. `test-results/`에서 스크린샷·비디오 확인');
    lines.push('2. `npm run test:e2e:report`로 HTML 리포트 확인');
    lines.push('3. 수정 후 `npm run test:e2e` 재실행');
    lines.push('4. 통과 시 이 리포트 파일은 자동 삭제됨');
    lines.push('');

    fs.mkdirSync(path.dirname(this.outputFile), { recursive: true });
    fs.writeFileSync(this.outputFile, lines.join('\n'), 'utf8');

    // eslint-disable-next-line no-console
    console.log(`\n📄 E2E 실패 리포트 저장: ${this.outputFile}`);
  }
}

module.exports = PlaywrightFailureMarkdownReporter;
