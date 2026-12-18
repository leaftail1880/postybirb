import { NPFTextBlock, TipTapNode } from '@postybirb/types';
import { DescriptionNodeTree } from '../description-node-tree';
import { ConversionContext } from '../description-node.base';
import { NpfConverter } from './npf-converter';

describe('NpfConverter', () => {
  let converter: NpfConverter;
  let context: ConversionContext;

  beforeEach(() => {
    converter = new NpfConverter();
    context = {
      website: 'tumblr',
      shortcuts: {},
      customShortcuts: new Map(),
      defaultDescription: [],
    };
  });

  describe('convertBlockNode', () => {
    it('should convert a simple paragraph to NPF text block', () => {
      const node: TipTapNode = {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Hello, World!',
          },
        ],
      };

      const resultJson = converter.convertBlockNode(node, context);
      const result = JSON.parse(resultJson);

      expect(result).toEqual({
        type: 'text',
        text: 'Hello, World!',
      });
    });

    it('should convert a paragraph with bold text to NPF with formatting', () => {
      const node: TipTapNode = {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'This is ',
          },
          {
            type: 'text',
            text: 'bold',
            marks: [{ type: 'bold' }],
          },
          {
            type: 'text',
            text: ' text',
          },
        ],
      };

      const resultJson = converter.convertBlockNode(node, context);
      const result = JSON.parse(resultJson) as NPFTextBlock;

      expect(result.type).toBe('text');
      expect(result.text).toBe('This is bold text');
      expect(result.formatting).toEqual([
        {
          start: 8,
          end: 12,
          type: 'bold',
        },
      ]);
    });

    it('should convert a paragraph with link mark to NPF with link formatting', () => {
      const node: TipTapNode = {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Visit ',
          },
          {
            type: 'text',
            text: 'PostyBirb',
            marks: [
              {
                type: 'link',
                attrs: { href: 'https://postybirb.com' },
              },
            ],
          },
        ],
      };

      const resultJson = converter.convertBlockNode(node, context);
      const result = JSON.parse(resultJson) as NPFTextBlock;

      expect(result.type).toBe('text');
      expect(result.text).toBe('Visit PostyBirb');
      expect(result.formatting).toEqual([
        {
          start: 6,
          end: 15,
          type: 'link',
          url: 'https://postybirb.com',
        },
      ]);
    });

    it('should convert heading to NPF text block with subtype', () => {
      const node: TipTapNode = {
        type: 'heading',
        attrs: { level: 1 },
        content: [
          {
            type: 'text',
            text: 'My Heading',
          },
        ],
      };

      const resultJson = converter.convertBlockNode(node, context);
      const result = JSON.parse(resultJson);

      expect(result).toEqual({
        type: 'text',
        text: 'My Heading',
        subtype: 'heading1',
      });
    });

    it('should convert image to NPF image block', () => {
      const node: TipTapNode = {
        type: 'image',
        attrs: {
          src: 'https://example.com/image.jpg',
          alt: 'My Image',
          width: 800,
          height: 600,
        },
      };

      const resultJson = converter.convertBlockNode(node, context);
      const result = JSON.parse(resultJson);

      expect(result).toEqual({
        type: 'image',
        media: [
          {
            url: 'https://example.com/image.jpg',
            type: 'image/jpeg',
            width: 800,
            height: 600,
          },
        ],
        alt_text: 'My Image',
      });
    });

    it('should handle multiple formatting types on same text', () => {
      const node: TipTapNode = {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Bold and Italic',
            marks: [{ type: 'bold' }, { type: 'italic' }],
          },
        ],
      };

      const resultJson = converter.convertBlockNode(node, context);
      const result = JSON.parse(resultJson) as NPFTextBlock;

      expect(result.type).toBe('text');
      expect(result.text).toBe('Bold and Italic');
      expect(result.formatting).toEqual([
        {
          start: 0,
          end: 15,
          type: 'bold',
        },
        {
          start: 0,
          end: 15,
          type: 'italic',
        },
      ]);
    });

    it('should handle custom shortcuts', () => {
      const shortcutContent: TipTapNode[] = [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Commission Info',
              marks: [{ type: 'bold' }],
            },
          ],
        },
      ];

      context.customShortcuts.set('cs-1', shortcutContent);

      const node: TipTapNode = {
        type: 'paragraph',
        content: [
          {
            type: 'text',
            text: 'Check out my ',
          },
          {
            type: 'customShortcut',
            attrs: { id: 'cs-1' },
          },
        ],
      };

      const resultJson = converter.convertBlockNode(node, context);
      const result = JSON.parse(resultJson) as NPFTextBlock;

      expect(result.type).toBe('text');
      expect(result.text).toBe('Check out my Commission Info');
      expect(result.formatting).toEqual([
        {
          start: 13,
          end: 28,
          type: 'bold',
        },
      ]);
    });

    it('should handle double spaces', () => {
      const shortcutContent: TipTapNode[] = [
        {
          type: 'paragraph',
          content: [
            {
              type: 'text',
              text: 'Commission Info',
              marks: [{ type: 'bold' }],
            },
          ],
        },
      ];

      context.customShortcuts.set('cs-1', shortcutContent);

      const nodes: TipTapNode[] = [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'aaa' }],
        },
        {
          type: 'defaultShortcut',
        },
        {
          type: 'paragraph',
          content: [],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'aaa' }],
        },
      ];

      const resultJson = converter.convert(nodes, context);
      const result = JSON.parse(resultJson) as NPFTextBlock;

      expect(result).toMatchInlineSnapshot(`
        [
          {
            "text": "aaa",
            "type": "text",
          },
          {
            "text": "",
            "type": "text",
          },
          {
            "text": "aaa",
            "type": "text",
          },
        ]
      `);
    });
  });

  /*
   * Investigation: why descriptions look different (spacing appears doubled)
   * on posted Tumblr posts compared with PostyBirb v3 (postybirb-plus).
   *
   * v3 posted through the legacy Tumblr API with a flat HTML body:
   * `Tumblr.preparseDescription` ran every block through
   * `CustomHTMLParser.parse`, which collapsed each `<p>`/`<div>`/`<pre>`
   * block into its content plus a single `<br>`. Tumblr therefore rendered
   * the description as consecutive lines with tight line-break spacing —
   * paragraph blocks produced no extra vertical spacing on the blog.
   *
   * The current implementation posts Tumblr NPF (Nuevo Post Format), where
   * every paragraph node becomes its own text block. Per the NPF spec, "a
   * text block represents a single paragraph of text", so Tumblr renders
   * each block as a paragraph with paragraph spacing. The same content
   * therefore renders with noticeably wider spacing between paragraphs/lines
   * than in v3.
   *
   * The tests below capture what the current pipeline actually sends to
   * Tumblr so the difference is documented and regression-proof.
   */
  describe('paragraph spacing investigation', () => {
    it('maps each paragraph to a separate text block (paragraph spacing per block on Tumblr)', () => {
      const nodes: TipTapNode[] = [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'First paragraph.' }],
        },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Second paragraph.' }],
        },
      ];

      const result = JSON.parse(
        converter.convert(nodes, context),
      ) as NPFTextBlock[];

      // One text block per paragraph. v3 collapsed the same content into a
      // single `<br>`-separated HTML flow (`A<br>B<br>`) with tight spacing.
      expect(result).toEqual([
        { type: 'text', text: 'First paragraph.' },
        { type: 'text', text: 'Second paragraph.' },
      ]);
    });

    it('preserves interior empty paragraphs as empty text blocks (Tumblr renders blank paragraphs)', () => {
      const nodes: TipTapNode[] = [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Above the gap.' }],
        },
        { type: 'paragraph', content: [] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Below the gap.' }],
        },
      ];

      const result = JSON.parse(
        converter.convert(nodes, context),
      ) as NPFTextBlock[];

      // Per the NPF spec ("Special Note: Leading and Trailing Empty Text
      // Blocks"), Tumblr trims empty text blocks only at the leading/trailing
      // edges and preserves interior ones, rendering each as a blank
      // paragraph. v3 turned empty blocks into a single `<br>` instead.
      expect(result).toEqual([
        { type: 'text', text: 'Above the gap.' },
        { type: 'text', text: '' },
        { type: 'text', text: 'Below the gap.' },
      ]);
    });

    it('encodes a hardBreak as a literal newline inside a single text block', () => {
      const node: TipTapNode = {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'Line one' },
          { type: 'hardBreak' },
          { type: 'text', text: 'Line two' },
        ],
      };

      const result = JSON.parse(
        converter.convertBlockNode(node, context),
      ) as NPFTextBlock;

      // v3 kept Shift+Enter as real `<br>` tags in the HTML body, which
      // Tumblr renders as tight line breaks. The current implementation
      // encodes hardBreak as `\n` within one text block instead; the NPF
      // spec defines a text block as "a single paragraph of text" and does
      // not define newline rendering inside blocks, so how these render on
      // Tumblr is client-dependent.
      expect(result.text).toBe('Line one\nLine two');
    });

    it('encodes consecutive hardBreaks as consecutive newlines inside one block', () => {
      const node: TipTapNode = {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'Above' },
          { type: 'hardBreak' },
          { type: 'hardBreak' },
          { type: 'text', text: 'Below' },
        ],
      };

      const result = JSON.parse(
        converter.convertBlockNode(node, context),
      ) as NPFTextBlock;

      // Two Shift+Enter presses (a user-made blank line within a paragraph)
      // become `\n\n` inside a single text block, not separate blocks.
      expect(result.text).toBe('Above\n\nBelow');
    });

    it('keeps a trailing hardBreak as a trailing newline inside the block', () => {
      const node: TipTapNode = {
        type: 'paragraph',
        content: [
          { type: 'text', text: 'Trailing break' },
          { type: 'hardBreak' },
        ],
      };

      const result = JSON.parse(
        converter.convertBlockNode(node, context),
      ) as NPFTextBlock;

      expect(result.text).toBe('Trailing break\n');
    });
  });

  describe('tumblr posting path (tree -> NpfConverter)', () => {
    it('trims leading and trailing empty paragraphs before sending to Tumblr', () => {
      const nodes: TipTapNode[] = [
        { type: 'paragraph', content: [] },
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Actual content.' }],
        },
        { type: 'paragraph', content: [] },
      ];

      const tree = new DescriptionNodeTree(context, nodes, {
        insertAd: false,
      });
      const result = JSON.parse(
        tree.parseWithConverter(new NpfConverter()),
      ) as NPFTextBlock[];

      // Empty edge paragraphs never reach Tumblr (the tree trims them, and
      // Tumblr would trim leading/trailing empty text blocks anyway).
      expect(result).toEqual([{ type: 'text', text: 'Actual content.' }]);
    });

    it('adds one spacing paragraph plus the ad paragraph when ads are enabled', () => {
      const nodes: TipTapNode[] = [
        {
          type: 'paragraph',
          content: [{ type: 'text', text: 'Content.' }],
        },
      ];

      const tree = new DescriptionNodeTree(context, nodes, {
        insertAd: true,
      });
      const result = JSON.parse(
        tree.parseWithConverter(new NpfConverter()),
      ) as NPFTextBlock[];

      // One-off spacing before the PostyBirb ad — not per-paragraph spacing.
      expect(result).toEqual([
        { type: 'text', text: 'Content.' },
        { type: 'text', text: '' },
        {
          type: 'text',
          text: 'Posted using PostyBirb',
          formatting: [
            { start: 0, end: 22, type: 'link', url: 'https://postybirb.com' },
          ],
        },
      ]);
    });
  });
});
