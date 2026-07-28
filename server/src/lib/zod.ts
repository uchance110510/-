import { z } from 'zod';

z.config(z.locales.ko());
z.config({
  customError: (issue) => {
    switch (issue.code) {
      case 'invalid_type':
        return issue.expected === 'nonoptional' || issue.input === undefined
          ? '필수 입력값입니다.'
          : '입력값의 형식이 올바르지 않습니다.';
      case 'invalid_value':
        return '허용되지 않는 값입니다.';
      case 'too_small':
        return issue.origin === 'string'
          ? `입력값은 ${issue.minimum.toString()}자 이상이어야 합니다.`
          : `입력값은 ${issue.minimum.toString()} 이상이어야 합니다.`;
      case 'too_big':
        return issue.origin === 'string'
          ? `입력값은 ${issue.maximum.toString()}자 이하여야 합니다.`
          : `입력값은 ${issue.maximum.toString()} 이하여야 합니다.`;
      case 'invalid_format':
        return '입력 형식이 올바르지 않습니다.';
      case 'not_multiple_of':
        return `${issue.divisor}의 배수로 입력해 주세요.`;
      case 'unrecognized_keys':
        return '허용되지 않는 입력 항목이 포함되어 있습니다.';
      case 'invalid_union':
      case 'invalid_key':
      case 'invalid_element':
      default:
        return '입력값이 올바르지 않습니다.';
    }
  },
});

export { z };
