// 代码高亮配色，跟站点的「墨与朱」一致：关键字朱红、数字赭黄、字符串墨绿、注释灰。
// 背景由 global.css 的 --code-bg 统一控制，这里的 bg 只是 Shiki 要求必填。
type Rule = [scope: string | string[], color: string, fontStyle?: string];

function theme(name: string, type: 'light' | 'dark', fg: string, bg: string, rules: Rule[]) {
  return {
    name,
    type,
    colors: { 'editor.foreground': fg, 'editor.background': bg },
    tokenColors: rules.map(([scope, foreground, fontStyle]) => ({ scope, settings: { foreground, ...(fontStyle ? { fontStyle } : {}) } })),
  };
}

const scopes = {
  comment: ['comment', 'punctuation.definition.comment'],
  keyword: ['keyword', 'storage', 'storage.type', 'storage.modifier', 'keyword.control', 'keyword.operator.new', 'keyword.operator.expression', 'variable.language', 'constant.language.boolean'],
  string: ['string', 'string.quoted', 'string.template', 'punctuation.definition.string', 'markup.inline.raw'],
  number: ['constant.numeric', 'constant.language', 'constant.character', 'support.constant'],
  func: ['entity.name.function', 'support.function', 'meta.function-call entity.name.function'],
  type: ['entity.name.type', 'entity.name.class', 'support.class', 'support.type', 'entity.other.inherited-class'],
  tag: ['entity.name.tag', 'meta.tag'],
  attr: ['entity.other.attribute-name', 'support.type.property-name', 'meta.object-literal.key'],
  operator: ['keyword.operator', 'punctuation'],
  heading: ['markup.heading', 'entity.name.section'],
  deleted: ['markup.deleted'],
  inserted: ['markup.inserted'],
};

export const inkLight = theme('ink-light', 'light', '#2b2926', '#f6f4ef', [
  [scopes.comment, '#8a857d', 'italic'],
  [scopes.operator, '#5c5852'],
  [scopes.keyword, '#b3321b'],
  [scopes.string, '#3f6b4c'],
  [scopes.number, '#8a5a00'],
  [scopes.func, '#1f4e79'],
  [scopes.type, '#7a4a12'],
  [scopes.tag, '#b3321b'],
  [scopes.attr, '#7a4a12'],
  [scopes.heading, '#1a1917', 'bold'],
  [scopes.deleted, '#b3321b'],
  [scopes.inserted, '#3f6b4c'],
]);

export const inkDark = theme('ink-dark', 'dark', '#e4dfd8', '#1b1918', [
  [scopes.comment, '#857f76', 'italic'],
  [scopes.operator, '#b0aaa1'],
  [scopes.keyword, '#f08a6f'],
  [scopes.string, '#9cc5a1'],
  [scopes.number, '#e0b36a'],
  [scopes.func, '#8fb8de'],
  [scopes.type, '#e6c08a'],
  [scopes.tag, '#f08a6f'],
  [scopes.attr, '#e6c08a'],
  [scopes.heading, '#ece8e2', 'bold'],
  [scopes.deleted, '#f08a6f'],
  [scopes.inserted, '#9cc5a1'],
]);
