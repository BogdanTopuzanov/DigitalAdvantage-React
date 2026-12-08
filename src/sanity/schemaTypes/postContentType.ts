import {defineArrayMember, defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {TextIcon} from '@sanity/icons/Text'
import {BlockContentIcon} from '@sanity/icons/BlockContent'

/**
 * Основной контент статьи: массив блоков.
 * Редактор собирает страницу сверху вниз: текст, картинка слева, картинка справа.
 * Порядок блоков в Sanity = порядок на странице.
 */
export const postContentType = defineType({
  name: 'postContent',
  title: 'Article Blocks',
  type: 'array',
  of: [
    // Intro: the first "Text only" block is the lead paragraph.
    // It is also what the /blog listing uses (first 200 characters).
    defineArrayMember({
      name: 'textSection',
      title: 'Text only',
      type: 'object',
      icon: TextIcon,
      initialValue: {
        alignment: 'left',
      },
      fields: [
        defineField({
          name: 'heading',
          title: 'Heading (optional)',
          type: 'string',
          description: 'Leave empty to show just a paragraph',
        }),
        defineField({
          name: 'text',
          title: 'Text',
          type: 'array',
          of: [defineArrayMember({type: 'block'})],
        }),
        defineField({
          name: 'alignment',
          title: 'Text alignment',
          type: 'string',
          description: 'Left (default), centered or right — applies to this block',
          initialValue: 'left',
          options: {
            list: [
              {title: 'Left', value: 'left'},
              {title: 'Center', value: 'center'},
              {title: 'Right', value: 'right'},
            ],
            layout: 'radio',
            direction: 'horizontal',
          },
        }),
      ],
      preview: {
        select: {title: 'heading', text: 'text', alignment: 'alignment'},
        prepare({title, text, alignment}) {
          const plain = (text || [])
            .map((b: any) => (b.children || []).map((c: any) => c.text).join(''))
            .join(' ')
          return {
            title: title || plain.slice(0, 60) || 'Text block',
            subtitle: `Text only · ${alignment || 'left'}`,
          }
        },
      },
    }),

    // Lead paragraph: must stay the very first block of every article.
    // The /blog listing pulls its preview from this block (first 200 characters).
    defineArrayMember({
      name: 'intro',
      title: 'Intro paragraph (200 characters shown on the Blog page)',
      type: 'object',
      icon: TextIcon,
      fields: [
        defineField({
          name: 'text',
          title: 'Intro text',
          type: 'array',
          of: [defineArrayMember({type: 'block'})],
          validation: (Rule) => Rule.required().min(1),
          description:
            'The opening paragraph. The Blog listing shows its first 200 characters.',
        }),
      ],
      preview: {
        select: {text: 'text'},
        prepare({text}) {
          const plain = (text || [])
            .map((b: any) => (b.children || []).map((c: any) => c.text).join(''))
            .join(' ')
          return {
            title: plain.slice(0, 60) || 'Intro paragraph',
            subtitle: 'Intro · 200 chars on /blog',
          }
        },
      },
    }),

    // 2. Картинка + текст (картинка слева или справа)
    defineArrayMember({
      name: 'mediaSection',
      title: 'Image + text',
      type: 'object',
      icon: ImageIcon,
      fields: [
        defineField({
          name: 'image',
          title: 'Image',
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({name: 'alt', title: 'Alternative text', type: 'string'}),
            defineField({
              name: 'caption',
              title: 'Caption (optional)',
              type: 'string',
            }),
          ],
        }),
        defineField({
          name: 'imagePosition',
          title: 'Image position',
          type: 'string',
          initialValue: 'left',
          options: {
            list: [
              {title: 'Left', value: 'left'},
              {title: 'Right', value: 'right'},
            ],
            layout: 'radio',
          },
        }),
        defineField({
          name: 'heading',
          title: 'Heading (optional)',
          type: 'string',
        }),
        defineField({
          name: 'text',
          title: 'Text',
          type: 'array',
          of: [defineArrayMember({type: 'block'})],
        }),
        defineField({
          name: 'alignment',
          title: 'Text alignment',
          type: 'string',
          description: 'Left (default), centered or right — applies to this block',
          initialValue: 'left',
          options: {
            list: [
              {title: 'Left', value: 'left'},
              {title: 'Center', value: 'center'},
              {title: 'Right', value: 'right'},
            ],
            layout: 'radio',
            direction: 'horizontal',
          },
        }),
      ],
      preview: {
        select: {media: 'image', heading: 'heading', pos: 'imagePosition', alignment: 'alignment'},
        prepare({media, heading, pos, alignment}) {
          return {
            title: heading || 'Image + text',
            subtitle: `Image ${pos === 'right' ? 'on the right' : 'on the left'} · ${alignment || 'left'}`,
            media,
          }
        },
      },
    }),

    // 3. Только картинка
    defineArrayMember({
      name: 'imageOnly',
      title: 'Image only',
      type: 'object',
      icon: ImageIcon,
      fields: [
        defineField({
          name: 'image',
          title: 'Image',
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({name: 'alt', title: 'Alternative text', type: 'string'}),
            defineField({name: 'caption', title: 'Caption (optional)', type: 'string'}),
          ],
        }),
      ],
      preview: {
        select: {media: 'image'},
        prepare({media}) {
          return {title: 'Image only', media}
        },
      },
    }),

    // 4. Две картинки рядом, без текста
    defineArrayMember({
      name: 'imagePair',
      title: 'Two images side by side',
      type: 'object',
      icon: ImageIcon,
      fields: [
        defineField({
          name: 'left',
          title: 'Left image',
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({name: 'alt', title: 'Alternative text', type: 'string'}),
            defineField({name: 'caption', title: 'Caption (optional)', type: 'string'}),
          ],
        }),
        defineField({
          name: 'right',
          title: 'Right image',
          type: 'image',
          options: {hotspot: true},
          fields: [
            defineField({name: 'alt', title: 'Alternative text', type: 'string'}),
            defineField({name: 'caption', title: 'Caption (optional)', type: 'string'}),
          ],
        }),
      ],
      preview: {
        select: {left: 'left', right: 'right'},
        prepare({left, right}) {
          return {
            title: 'Two images side by side',
            subtitle: [left?.caption, right?.caption].filter(Boolean).join(' · ') || 'Side by side',
            media: left || right,
          }
        },
      },
    }),

    // 4. Старый «Rich text» (headings/lists/quote/images) — чтобы старые статьи не сломались
    defineArrayMember({
      name: 'richtext',
      title: 'Rich text (headings, lists, quotes, images)',
      type: 'object',
      icon: BlockContentIcon,
      fields: [
        defineField({
          name: 'content',
          title: 'Content',
          type: 'blockContent',
        }),
      ],
      preview: {
        select: {content: 'content'},
        prepare({content}) {
          const first = (content || []).find((b: any) => b._type === 'block')
          const plain = first ? (first.children || []).map((c: any) => c.text).join('') : ''
          const align = ['left', 'center', 'right'].includes(first?.style) ? first.style : 'left'
          return {title: plain.slice(0, 60) || 'Rich text', subtitle: `Rich text · ${align}`}
        },
      },
    }),
  ],
})
