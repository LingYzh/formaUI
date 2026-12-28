export type HighlightLanguage = 'tsx' | 'css' | 'json';

export type WebStormTokenType =
  | 'plain'
  | 'comment'
  | 'keyword'
  | 'string'
  | 'number'
  | 'function'
  | 'property'
  | 'tag'
  | 'type'
  | 'color'
  | 'punctuation';

export interface HighlightToken {
  type: WebStormTokenType;
  value: string;
}

const TS_KEYWORDS = new Set([
  'import',
  'export',
  'from',
  'default',
  'as',
  'function',
  'const',
  'let',
  'var',
  'return',
  'if',
  'else',
  'for',
  'while',
  'do',
  'switch',
  'case',
  'break',
  'continue',
  'try',
  'catch',
  'finally',
  'throw',
  'new',
  'typeof',
  'instanceof',
  'in',
  'of',
  'void',
  'delete',
  'async',
  'await',
  'yield',
  'class',
  'extends',
  'implements',
  'interface',
  'type',
  'enum',
  'readonly',
  'keyof',
  'declare',
  'namespace',
  'true',
  'false',
  'null',
  'undefined',
  'this',
  'super',
]);

const TS_PRIMITIVE_TYPES = new Set([
  'string',
  'number',
  'boolean',
  'any',
  'unknown',
  'never',
  'object',
  'symbol',
  'bigint',
]);

const CSS_KEYWORDS = new Set([
  'transparent',
  'currentColor',
  'inherit',
  'initial',
  'unset',
  'none',
  'auto',
  'solid',
  'dashed',
  'dotted',
  'block',
  'inline',
  'flex',
  'grid',
  'absolute',
  'relative',
  'fixed',
  'sticky',
  'important',
  'ease',
  'linear',
  'infinite',
  'forwards',
]);

/**
 * Authentic JetBrains WebStorm (New UI Dark / Darcula) syntax colors.
 */
export const WEBSTORM_DARK_CLASSES: Record<WebStormTokenType, string> = {
  plain: 'text-[#BCBEC4]',
  comment: 'text-[#7A7E85] italic',
  keyword: 'text-[#CF8E6D]',
  string: 'text-[#6AAB73]',
  number: 'text-[#2AACB8]',
  function: 'text-[#56A8F5]',
  property: 'text-[#C77DBB]',
  tag: 'text-[#D5B778]',
  type: 'text-[#6FAFBD]',
  color: 'text-[#56A8F5]',
  punctuation: 'text-[#BCBEC4]',
};

/**
 * Adaptive WebStorm Light (IntelliJ New UI Light) + WebStorm Dark classes
 * for inline code previews embedded inside light/dark surfaces.
 */
export const WEBSTORM_ADAPTIVE_CLASSES: Record<WebStormTokenType, string> = {
  plain: 'text-[#080808] dark:text-[#BCBEC4]',
  comment: 'text-[#8C8C8C] italic dark:text-[#7A7E85]',
  keyword: 'text-[#0033B3] font-medium dark:text-[#CF8E6D] dark:font-normal',
  string: 'text-[#067D17] dark:text-[#6AAB73]',
  number: 'text-[#1750EB] dark:text-[#2AACB8]',
  function: 'text-[#00627A] dark:text-[#56A8F5]',
  property: 'text-[#871094] dark:text-[#C77DBB]',
  tag: 'text-[#0033B3] dark:text-[#D5B778]',
  type: 'text-[#00627A] dark:text-[#6FAFBD]',
  color: 'text-[#1750EB] dark:text-[#56A8F5]',
  punctuation: 'text-[#383A42] dark:text-[#BCBEC4]',
};

export function detectLanguageFromFilename(filename?: string): HighlightLanguage {
  if (!filename) return 'tsx';
  const lower = filename.toLowerCase();
  if (lower.endsWith('.css') || lower.endsWith('.scss')) return 'css';
  if (lower.endsWith('.json')) return 'json';
  return 'tsx';
}

export function getLanguageBadge(lang: HighlightLanguage, filename?: string): string {
  if (filename) {
    const ext = filename.split('.').pop()?.toUpperCase();
    if (ext && ['TSX', 'TS', 'JSX', 'JS', 'CSS', 'SCSS', 'JSON'].includes(ext)) {
      return ext;
    }
  }
  return lang.toUpperCase();
}

function pushToken(tokens: HighlightToken[], type: WebStormTokenType, value: string) {
  if (!value) return;
  const last = tokens[tokens.length - 1];
  if (last && last.type === type && type !== 'color') {
    last.value += value;
  } else {
    tokens.push({ type, value });
  }
}

function isIdentStart(ch: string): boolean {
  return /[A-Za-z_$]/.test(ch);
}

function isIdentChar(ch: string): boolean {
  return /[A-Za-z0-9_$]/.test(ch);
}

function peekNextNonWs(source: string, from: number): string {
  let i = from;
  while (i < source.length && /\s/.test(source[i])) i += 1;
  return source[i] ?? '';
}

function isGenericCall(source: string, from: number): boolean {
  if (source[from] !== '<') return false;
  let depth = 0;
  let i = from;
  const maxScan = Math.min(source.length, from + 120);
  while (i < maxScan) {
    const ch = source[i];
    if (ch === '<') depth += 1;
    else if (ch === '>') {
      depth -= 1;
      if (depth === 0) {
        return peekNextNonWs(source, i + 1) === '(';
      }
    } else if (ch === ';' || ch === '\n') {
      return false;
    }
    i += 1;
  }
  return false;
}

function tokenizeJson(code: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let i = 0;

  while (i < code.length) {
    const ch = code[i];

    // Whitespace
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < code.length && /\s/.test(code[j])) j += 1;
      pushToken(tokens, 'plain', code.slice(i, j));
      i = j;
      continue;
    }

    // String or JSON property key
    if (ch === '"') {
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === '"') {
          j += 1;
          break;
        }
        j += 1;
      }
      const nextChar = peekNextNonWs(code, j);
      pushToken(tokens, nextChar === ':' ? 'property' : 'string', code.slice(i, j));
      i = j;
      continue;
    }

    // Number
    const numMatch = code.slice(i).match(/^-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/);
    if (numMatch) {
      pushToken(tokens, 'number', numMatch[0]);
      i += numMatch[0].length;
      continue;
    }

    // Booleans / null
    const kwMatch = code.slice(i).match(/^(?:true|false|null)\b/);
    if (kwMatch) {
      pushToken(tokens, 'keyword', kwMatch[0]);
      i += kwMatch[0].length;
      continue;
    }

    // Punctuation
    pushToken(tokens, 'punctuation', ch);
    i += 1;
  }

  return tokens;
}

function tokenizeCss(code: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let i = 0;
  let blockDepth = 0;
  let inValue = false;

  while (i < code.length) {
    const ch = code[i];

    // Whitespace
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < code.length && /\s/.test(code[j])) j += 1;
      pushToken(tokens, 'plain', code.slice(i, j));
      i = j;
      continue;
    }

    // Block comment
    if (ch === '/' && code[i + 1] === '*') {
      const end = code.indexOf('*/', i + 2);
      const stop = end === -1 ? code.length : end + 2;
      pushToken(tokens, 'comment', code.slice(i, stop));
      i = stop;
      continue;
    }

    // String
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === quote) {
          j += 1;
          break;
        }
        j += 1;
      }
      pushToken(tokens, 'string', code.slice(i, j));
      i = j;
      continue;
    }

    // Structural punctuation
    if (ch === '{') {
      blockDepth += 1;
      inValue = false;
      pushToken(tokens, 'punctuation', ch);
      i += 1;
      continue;
    }

    if (ch === '}') {
      blockDepth = Math.max(0, blockDepth - 1);
      inValue = false;
      pushToken(tokens, 'punctuation', ch);
      i += 1;
      continue;
    }

    if (ch === ';' && blockDepth > 0) {
      inValue = false;
      pushToken(tokens, 'punctuation', ch);
      i += 1;
      continue;
    }

    if (ch === ':' && blockDepth > 0 && !inValue) {
      inValue = true;
      pushToken(tokens, 'punctuation', ch);
      i += 1;
      continue;
    }

    // Outside declaration block: @rules and selectors
    if (blockDepth === 0) {
      if (ch === '@') {
        const atMatch = code.slice(i).match(/^@[A-Za-z-]+/);
        if (atMatch) {
          pushToken(tokens, 'keyword', atMatch[0]);
          i += atMatch[0].length;
          continue;
        }
      }
      const selMatch = code.slice(i).match(/^[^\s{}/*;"']+/);
      if (selMatch) {
        pushToken(tokens, 'tag', selMatch[0]);
        i += selMatch[0].length;
        continue;
      }
      pushToken(tokens, 'punctuation', ch);
      i += 1;
      continue;
    }

    // Inside declaration block: property name
    if (!inValue) {
      const propMatch = code.slice(i).match(/^--?[A-Za-z0-9_-]+|^[A-Za-z][A-Za-z0-9-]*/);
      if (propMatch) {
        pushToken(tokens, 'property', propMatch[0]);
        i += propMatch[0].length;
        continue;
      }
      pushToken(tokens, 'punctuation', ch);
      i += 1;
      continue;
    }

    // Inside declaration value
    // Hex color
    const hexMatch = code.slice(i).match(/^#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/);
    if (hexMatch) {
      pushToken(tokens, 'color', hexMatch[0]);
      i += hexMatch[0].length;
      continue;
    }

    // CSS custom property reference (--forma-*)
    const varRefMatch = code.slice(i).match(/^--[A-Za-z0-9_-]+/);
    if (varRefMatch) {
      pushToken(tokens, 'property', varRefMatch[0]);
      i += varRefMatch[0].length;
      continue;
    }

    // CSS number + optional unit
    const numUnitMatch = code.slice(i).match(/^-?\d+(?:\.\d+)?(?:px|rem|em|vh|vw|%|ms|s|deg|fr)?\b/);
    if (numUnitMatch) {
      pushToken(tokens, 'number', numUnitMatch[0]);
      i += numUnitMatch[0].length;
      continue;
    }

    // CSS function or keyword
    const wordMatch = code.slice(i).match(/^[A-Za-z_][A-Za-z0-9_-]*/);
    if (wordMatch) {
      const word = wordMatch[0];
      const nextCh = code[i + word.length];
      if (nextCh === '(') {
        pushToken(tokens, 'function', word);
      } else if (CSS_KEYWORDS.has(word)) {
        pushToken(tokens, 'keyword', word);
      } else {
        pushToken(tokens, 'string', word);
      }
      i += word.length;
      continue;
    }

    pushToken(tokens, 'punctuation', ch);
    i += 1;
  }

  return tokens;
}

type TsxFrame =
  | { kind: 'code' }
  | { kind: 'jsx-tag' }
  | { kind: 'jsx-children' }
  | { kind: 'jsx-expr'; braceDepth: number }
  | { kind: 'template-expr'; braceDepth: number };

function canStartJsxTag(lastCodeToken: { type: WebStormTokenType; value: string } | null): boolean {
  if (!lastCodeToken) return true;
  if (lastCodeToken.type === 'keyword') return true;
  if (lastCodeToken.type === 'tag') return true;
  if (lastCodeToken.type === 'punctuation') {
    const v = lastCodeToken.value.trim();
    // After closing paren/bracket, `<` is typically comparison, not JSX
    if (v.endsWith(')') || v.endsWith(']')) return false;
    return true;
  }
  return false;
}

function tokenizeTsx(code: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  const stack: TsxFrame[] = [{ kind: 'code' }];
  const state: { lastSignificant: { type: WebStormTokenType; value: string } | null } = {
    lastSignificant: null,
  };
  let i = 0;

  const emit = (type: WebStormTokenType, value: string) => {
    pushToken(tokens, type, value);
    if (type !== 'comment' && value.trim().length > 0) {
      state.lastSignificant = { type, value: value.trim() };
    }
  };

  while (i < code.length) {
    const frame = stack[stack.length - 1];
    const ch = code[i];

    /* ------------------------ JSX Children Text Mode ------------------------ */
    if (frame.kind === 'jsx-children') {
      // Closing JSX tag </Tag> or </>
      if (ch === '<' && code[i + 1] === '/') {
        const closeMatch = code.slice(i).match(/^<\/\s*([A-Za-z_$][A-Za-z0-9_$.-]*)?\s*>/);
        if (closeMatch) {
          emit('tag', closeMatch[0]);
          i += closeMatch[0].length;
          if (stack.length > 1) stack.pop();
          continue;
        }
      }

      // Fragment opening <>
      if (ch === '<' && code[i + 1] === '>') {
        emit('tag', '<>');
        i += 2;
        stack.push({ kind: 'jsx-children' });
        continue;
      }

      // Nested opening JSX tag <TagName
      if (ch === '<' && /[A-Za-z]/.test(code[i + 1] ?? '')) {
        const openMatch = code.slice(i).match(/^<([A-Za-z][A-Za-z0-9_$.-]*)/);
        if (openMatch) {
          emit('tag', openMatch[0]);
          i += openMatch[0].length;
          stack.push({ kind: 'jsx-tag' });
          continue;
        }
      }

      // Inline JSX expression { ... }
      if (ch === '{') {
        emit('punctuation', '{');
        i += 1;
        stack.push({ kind: 'jsx-expr', braceDepth: 1 });
        continue;
      }

      // Plain JSX text up to next < or {
      let j = i + 1;
      while (j < code.length && code[j] !== '<' && code[j] !== '{') {
        j += 1;
      }
      pushToken(tokens, 'plain', code.slice(i, j));
      i = j;
      continue;
    }

    /* -------------------------- JSX Opening Tag Mode ------------------------ */
    if (frame.kind === 'jsx-tag') {
      if (/\s/.test(ch)) {
        let j = i + 1;
        while (j < code.length && /\s/.test(code[j])) j += 1;
        pushToken(tokens, 'plain', code.slice(i, j));
        i = j;
        continue;
      }

      // Self-closing />
      if (ch === '/' && code[i + 1] === '>') {
        emit('tag', '/>');
        i += 2;
        stack.pop();
        continue;
      }

      // End of opening tag >
      if (ch === '>') {
        emit('tag', '>');
        i += 1;
        stack.pop();
        stack.push({ kind: 'jsx-children' });
        continue;
      }

      // Prop expression { ... }
      if (ch === '{') {
        emit('punctuation', '{');
        i += 1;
        stack.push({ kind: 'jsx-expr', braceDepth: 1 });
        continue;
      }

      // Attribute string value "..." or '...'
      if (ch === '"' || ch === "'") {
        const quote = ch;
        let j = i + 1;
        while (j < code.length) {
          if (code[j] === '\\') {
            j += 2;
            continue;
          }
          if (code[j] === quote) {
            j += 1;
            break;
          }
          j += 1;
        }
        emit('string', code.slice(i, j));
        i = j;
        continue;
      }

      // Attribute name (supports hyphenated aria-*, data-*)
      if (isIdentStart(ch)) {
        let j = i + 1;
        while (j < code.length && /[A-Za-z0-9_$-]/.test(code[j])) j += 1;
        emit('property', code.slice(i, j));
        i = j;
        continue;
      }

      // = or other punctuation inside tag head
      emit('punctuation', ch);
      i += 1;
      continue;
    }

    /* ----------------------- JS / TS / Expr Code Mode ----------------------- */
    // Whitespace
    if (/\s/.test(ch)) {
      let j = i + 1;
      while (j < code.length && /\s/.test(code[j])) j += 1;
      pushToken(tokens, 'plain', code.slice(i, j));
      i = j;
      continue;
    }

    // Single-line comment
    if (ch === '/' && code[i + 1] === '/') {
      const nl = code.indexOf('\n', i + 2);
      const stop = nl === -1 ? code.length : nl;
      emit('comment', code.slice(i, stop));
      i = stop;
      continue;
    }

    // Multi-line comment
    if (ch === '/' && code[i + 1] === '*') {
      const end = code.indexOf('*/', i + 2);
      const stop = end === -1 ? code.length : end + 2;
      emit('comment', code.slice(i, stop));
      i = stop;
      continue;
    }

    // Closing brace for jsx-expr or template-expr
    if (ch === '}' && (frame.kind === 'jsx-expr' || frame.kind === 'template-expr')) {
      frame.braceDepth -= 1;
      if (frame.braceDepth === 0) {
        if (frame.kind === 'template-expr') {
          emit('keyword', '}');
          i += 1;
          stack.pop();
          // Continue scanning rest of template literal
          let j = i;
          while (j < code.length) {
            if (code[j] === '\\') {
              j += 2;
              continue;
            }
            if (code[j] === '$' && code[j + 1] === '{') {
              if (j > i) emit('string', code.slice(i, j));
              emit('keyword', '${');
              i = j + 2;
              stack.push({ kind: 'template-expr', braceDepth: 1 });
              break;
            }
            if (code[j] === '`') {
              emit('string', code.slice(i, j + 1));
              i = j + 1;
              break;
            }
            j += 1;
          }
          if (j >= code.length && i < code.length) {
            emit('string', code.slice(i));
            i = code.length;
          }
          continue;
        }
        emit('punctuation', '}');
        i += 1;
        stack.pop();
        continue;
      }
      emit('punctuation', '}');
      i += 1;
      continue;
    }

    if (ch === '{' && (frame.kind === 'jsx-expr' || frame.kind === 'template-expr')) {
      frame.braceDepth += 1;
      emit('punctuation', '{');
      i += 1;
      continue;
    }

    // Single or double quoted string
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < code.length) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === quote) {
          j += 1;
          break;
        }
        j += 1;
      }
      emit('string', code.slice(i, j));
      i = j;
      continue;
    }

    // Template literal `...`
    if (ch === '`') {
      let j = i + 1;
      let enteredInterpolation = false;
      while (j < code.length) {
        if (code[j] === '\\') {
          j += 2;
          continue;
        }
        if (code[j] === '$' && code[j + 1] === '{') {
          emit('string', code.slice(i, j));
          emit('keyword', '${');
          i = j + 2;
          stack.push({ kind: 'template-expr', braceDepth: 1 });
          enteredInterpolation = true;
          break;
        }
        if (code[j] === '`') {
          emit('string', code.slice(i, j + 1));
          i = j + 1;
          enteredInterpolation = true;
          break;
        }
        j += 1;
      }
      if (!enteredInterpolation) {
        emit('string', code.slice(i));
        i = code.length;
      }
      continue;
    }

    // JSX Fragment <> or </>
    if (ch === '<' && code[i + 1] === '>' && canStartJsxTag(state.lastSignificant)) {
      emit('tag', '<>');
      i += 2;
      stack.push({ kind: 'jsx-children' });
      continue;
    }

    // Closing JSX tag in code context (fallback)
    if (ch === '<' && code[i + 1] === '/') {
      const closeMatch = code.slice(i).match(/^<\/\s*([A-Za-z_$][A-Za-z0-9_$.-]*)?\s*>/);
      if (closeMatch) {
        emit('tag', closeMatch[0]);
        i += closeMatch[0].length;
        continue;
      }
    }

    // Opening JSX tag <TagName
    if (ch === '<' && /[A-Za-z]/.test(code[i + 1] ?? '') && canStartJsxTag(state.lastSignificant)) {
      const openMatch = code.slice(i).match(/^<([A-Za-z][A-Za-z0-9_$.-]*)/);
      if (openMatch) {
        emit('tag', openMatch[0]);
        i += openMatch[0].length;
        stack.push({ kind: 'jsx-tag' });
        continue;
      }
    }

    // Numbers (hex, binary, float, int)
    const numMatch = code.slice(i).match(/^(?:0x[0-9a-fA-F]+|\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)\b/);
    if (numMatch) {
      emit('number', numMatch[0]);
      i += numMatch[0].length;
      continue;
    }

    // Arrow =>
    if (ch === '=' && code[i + 1] === '>') {
      emit('keyword', '=>');
      i += 2;
      continue;
    }

    // Identifiers, keywords, functions, properties, types
    if (isIdentStart(ch)) {
      let j = i + 1;
      while (j < code.length && isIdentChar(code[j])) j += 1;
      const word = code.slice(i, j);
      const nextNonWs = peekNextNonWs(code, j);
      const prevIsDot = state.lastSignificant?.value === '.';

      if (TS_KEYWORDS.has(word) && !prevIsDot) {
        emit('keyword', word);
      } else if (nextNonWs === '(' || isGenericCall(code, j)) {
        emit('function', word);
      } else if (prevIsDot) {
        emit('property', word);
      } else if (
        nextNonWs === ':' &&
        code[j] !== ':' &&
        state.lastSignificant?.value !== '?'
      ) {
        emit('property', word);
      } else if (TS_PRIMITIVE_TYPES.has(word)) {
        emit('type', word);
      } else if (/^[A-Z][A-Za-z0-9_$]*$/.test(word)) {
        // PascalCase component, class, interface, or constant
        emit(/^[A-Z0-9_]+$/.test(word) && word.length > 1 ? 'property' : 'type', word);
      } else {
        emit('plain', word);
      }
      i = j;
      continue;
    }

    // Punctuation & operators
    emit('punctuation', ch);
    i += 1;
  }

  return tokens;
}

export function tokenizeCode(code: string, language: HighlightLanguage): HighlightToken[] {
  switch (language) {
    case 'css':
      return tokenizeCss(code);
    case 'json':
      return tokenizeJson(code);
    case 'tsx':
    default:
      return tokenizeTsx(code);
  }
}

export function splitTokensByLine(tokens: HighlightToken[]): HighlightToken[][] {
  const lines: HighlightToken[][] = [[]];
  for (const token of tokens) {
    if (!token.value.includes('\n')) {
      lines[lines.length - 1].push(token);
      continue;
    }
    const parts = token.value.split('\n');
    parts.forEach((part, idx) => {
      if (idx > 0) lines.push([]);
      if (part.length > 0) {
        lines[lines.length - 1].push({ type: token.type, value: part });
      }
    });
  }
  return lines;
}
