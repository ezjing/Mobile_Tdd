const fs = require('fs');
const path = require('path');

const DEFAULT_OUTPUT = path.join(
  process.cwd(),
  'src/Mobile_Tdd/reports/jest-failure-report.md'
);

class JestFailureMarkdownReporter {
  constructor(_globalConfig, options = {}) {
    this.outputFile = options.outputFile
      ? path.resolve(process.cwd(), options.outputFile)
      : DEFAULT_OUTPUT;
  }

  onRunComplete(_contexts, results) {
    const hasFailure =
      results.numFailedTests > 0 || results.numFailedTestSuites > 0;

    if (!hasFailure) {
      if (fs.existsSync(this.outputFile)) {
        fs.unlinkSync(this.outputFile);
      }
      return;
    }

    const lines = [
      '# Jest 테스트 실패 리포트',
      '',
      `- **실행 시각**: ${new Date().toISOString()}`,
      `- **실패 Suite**: ${results.numFailedTestSuites}`,
      `- **실패 Test**: ${results.numFailedTests}`,
      `- **통과 Test**: ${results.numPassedTests}`,
      `- **스킵 Test**: ${results.numPendingTests}`,
      '',
      '## 실패 분류 (수동 체크)',
      '',
      '실패 원인을 아래 중 하나로 분류한 뒤 수정합니다. (`ai-test-playbook.md` 참고)',
      '',
      '- [ ] 테스트 문제 (잘못된 assertion, 과도한 mock, 비결정적 테스트)',
      '- [ ] 제품 코드 문제 (로직 버그, 예외 처리 누락)',
      '- [ ] 환경 문제 (ESM/Jest 설정, 의존성, CI 환경)',
      '',
      '## 실패 상세',
      '',
    ];

    for (const suite of results.testResults) {
      if (suite.numFailingTests === 0) continue;

      const relativePath = path.relative(process.cwd(), suite.testFilePath);
      lines.push(`### \`${relativePath}\``);
      lines.push('');

      for (const test of suite.testResults) {
        if (test.status !== 'failed') continue;

        lines.push(`#### ${test.fullName}`);
        lines.push('');

        if (test.failureMessages?.length) {
          lines.push('```text');
          lines.push(test.failureMessages.join('\n\n'));
          lines.push('```');
          lines.push('');
        }
      }
    }

    lines.push('## 다음 액션');
    lines.push('');
    lines.push('1. 위 분류에 따라 테스트/제품/환경 중 어디를 수정할지 결정');
    lines.push('2. 수정 후 `npm run test:ci` 재실행');
    lines.push('3. 통과 시 이 리포트 파일은 자동 삭제됨');
    lines.push('');

    fs.mkdirSync(path.dirname(this.outputFile), { recursive: true });
    fs.writeFileSync(this.outputFile, lines.join('\n'), 'utf8');

    // eslint-disable-next-line no-console
    console.log(`\n📄 Jest 실패 리포트 저장: ${this.outputFile}`);
  }
}

module.exports = JestFailureMarkdownReporter;
