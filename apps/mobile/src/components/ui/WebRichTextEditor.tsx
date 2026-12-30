import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { colors, radii } from '@apex/shared';

export interface WebRichTextEditorHandle {
  toggleBold: () => void;
  toggleItalic: () => void;
  insertText: (text: string) => void;
  focus: () => void;
}

interface WebRichTextEditorProps {
  value: string;
  onChangeText: (markdown: string) => void;
  placeholder?: string;
  minHeight?: number;
  textColor?: string;
  maxLength?: number;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function markdownToSafeHtml(md: string): string {
  if (!md) return '';
  const escaped = escapeHtml(md);
  return escaped
    .replace(/\*\*\*([^*\n]+)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
    .replace(/\n/g, '<br>');
}

function serializeNode(node: Node): string {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent ?? '';
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return '';
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toUpperCase();
  if (tag === 'BR') {
    return '\n';
  }

  let inner = '';
  el.childNodes.forEach((child) => {
    inner += serializeNode(child);
  });

  if (tag === 'STRONG' || tag === 'B') {
    if (!inner) return '';
    return `**${inner}**`;
  }
  if (tag === 'EM' || tag === 'I') {
    if (!inner) return '';
    return `*${inner}*`;
  }
  if (tag === 'DIV' || tag === 'P') {
    return `\n${inner}`;
  }

  return inner;
}

function htmlToMarkdown(root: HTMLElement): string {
  let out = '';
  root.childNodes.forEach((child) => {
    out += serializeNode(child);
  });
  return out
    .replace(/^\n+/, '')
    .replace(/\u00a0/g, ' ')
    .replace(/\*{4,}/g, '');
}

/**
 * Zero-dependency WYSIWYG rich-text editor for Expo Web (contentEditable).
 * Shows real bold/italic formatting directly inside the input box while typing,
 * and serializes safely to **bold** / *italic* markdown for backend storage.
 */
export const WebRichTextEditor = forwardRef<
  WebRichTextEditorHandle,
  WebRichTextEditorProps
>(function WebRichTextEditor(
  {
    value,
    onChangeText,
    placeholder = 'Bạn đang nghĩ gì?',
    minHeight = 170,
    textColor = colors.text.primary,
    maxLength = 10000,
  },
  ref,
) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const lastEmittedRef = useRef<string>(value);

  // Sync external value changes (e.g. initial load in Edit mode) into DOM
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const el = editorRef.current;
    if (!el) return;
    if (value === lastEmittedRef.current && el.innerHTML !== '') return;
    if (value === '' && el.innerHTML === '') return;
    el.innerHTML = markdownToSafeHtml(value);
    lastEmittedRef.current = value;
  }, [value]);

  const emitChange = () => {
    const el = editorRef.current;
    if (!el) return;
    const nextMd = htmlToMarkdown(el).slice(0, maxLength);
    lastEmittedRef.current = nextMd;
    onChangeText(nextMd);
  };

  useImperativeHandle(ref, () => ({
    focus: () => {
      editorRef.current?.focus();
    },
    toggleBold: () => {
      if (Platform.OS !== 'web' || !editorRef.current) return;
      editorRef.current.focus();
      document.execCommand('bold', false);
      emitChange();
    },
    toggleItalic: () => {
      if (Platform.OS !== 'web' || !editorRef.current) return;
      editorRef.current.focus();
      document.execCommand('italic', false);
      emitChange();
    },
    insertText: (text: string) => {
      if (Platform.OS !== 'web' || !editorRef.current) return;
      editorRef.current.focus();
      document.execCommand('insertText', false, text);
      emitChange();
    },
  }));

  if (Platform.OS !== 'web') {
    return null;
  }

  const isEmpty = value.trim().length === 0;

  return (
    <View style={[styles.container, { minHeight }]}>
      {isEmpty ? (
        <Text pointerEvents="none" style={styles.placeholder}>
          {placeholder}
        </Text>
      ) : null}
      {React.createElement('div', {
        ref: editorRef,
        contentEditable: true,
        suppressContentEditableWarning: true,
        role: 'textbox',
        'aria-multiline': true,
        onInput: emitChange,
        onKeyDown: (e: React.KeyboardEvent<HTMLDivElement>) => {
          const hasMod = e.ctrlKey || e.metaKey;
          if (!hasMod) return;
          const key = e.key.toLowerCase();
          if (key === 'b') {
            e.preventDefault();
            document.execCommand('bold', false);
            emitChange();
          } else if (key === 'i') {
            e.preventDefault();
            document.execCommand('italic', false);
            emitChange();
          }
        },
        onPaste: (e: React.ClipboardEvent<HTMLDivElement>) => {
          const items = e.clipboardData?.items;
          if (items) {
            for (let i = 0; i < items.length; i += 1) {
              if (
                items[i].kind === 'file' &&
                items[i].type.startsWith('image/')
              ) {
                // Handled by the page-level clipboard image uploader
                e.preventDefault();
                return;
              }
            }
          }
          const plain = e.clipboardData?.getData('text/plain');
          if (plain !== undefined) {
            e.preventDefault();
            document.execCommand('insertText', false, plain);
            emitChange();
          }
        },
        style: {
          outline: 'none',
          minHeight: minHeight - 24,
          fontSize: 15.5,
          lineHeight: '23px',
          color: textColor,
          fontFamily: 'inherit',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          cursor: 'text',
        },
      })}
    </View>
  );
});

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: colors.border.subtle,
    borderRadius: radii.md,
    backgroundColor: '#FFFDF5',
  },
  placeholder: {
    position: 'absolute',
    top: 12,
    left: 14,
    right: 14,
    fontSize: 15.5,
    lineHeight: 23,
    color: colors.text.secondary,
  },
});
