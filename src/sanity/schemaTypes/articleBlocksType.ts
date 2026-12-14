import {defineArrayMember, defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons/Image'
import {ImagesIcon} from '@sanity/icons/Images'
import {BlockContentIcon} from '@sanity/icons/BlockContent'

/**
 * "Article Blocks" — the article body of a post.
 *
 * Every block of the article is ONE item in the editor, so the writer can pick
 * the layout explicitly:
 *   • Text only
 *   • Image + Text  (image on the left, text on the right)
 *   • Text + Image  (text on the left, image on the right)
 *   • Image + Image (two images side by side)
 *
 * All members are declared INLINE right here (no named object types), which is
 * what Studio accepts without the "Item of type object not valid" error.
 */

const altField = defineField({
  name: 'alt',
  title: 'Alternative text (accessibility)',
  type: 'string',
})

const imageMember = (title: string) =>
  defineArrayMember({
    type: 'image',
    title,
    icon: ImageIcon,
    options: {hotspot: true},
    fields: [altField],
  })

const imageField = (title: string) =>
  defineField({
    name: 'image',
    title,
    type: 'image',
    options: {hotspot: true},
    fields: [altField],
  })

const richText = (title: string) =>
  defineField({
    name: 'text',
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'block',
        styles: [
          {title: 'Normal', value: 'normal'},
          {title: 'Heading', value: 'h2'},
        ],
        lists: [{title: 'Bullet', value: 'bullet'}],
        marks: {
          decorators: [
            {title: 'Strong', value: 'strong'},
            {title: 'Emphasis', value: 'em'},
          ],
          annotations: [
            {
              title: 'Link',
              name: 'link',
              type: 'object',
              fields: [{name: 'href', title: 'URL', type: 'url'}],
            },
          ],
        },
      }),
    ],
  })

const previewText = (node: any) =>
  (node?.text ?? '')
    .map((b: any) => b.children?.map((c: any) => c.text).join('') ?? '')
    .join(' ')
    .slice(0, 80) || undefined

export const articleBlocksType = defineType({
  name: 'articleBlocks',
  title: 'Article Blocks',
  type: 'array',
  of: [
    // 1. Text only
    defineArrayMember({
      type: 'object',
      name: 'textOnly',
      title: 'Text only',
      icon: BlockContentIcon,
      fields: [richText('Text')],
      preview: {
        select: {text: 'text', media: 'text'},
        prepare: ({text, media}) => ({
          title: previewText({text}) || 'Text only',
          media,
        }),
      },
    }),

    // 2. Image + Text
    defineArrayMember({
      type: 'object',
      name: 'imageWithText',
      title: 'Image + Text',
      icon: ImageIcon,
      fields: [
        imageField('Image'),
        defineField({name: 'imagePosition', title: 'Image position', type: 'string',
          options: {list: [{title: 'Left', value: 'left'}, {title: 'Right', value: 'right'}], layout: 'radio'},
          initialValue: 'left'}),
        richText('Text'),
      ],
      preview: {
        select: {media: 'image', text: 'text'},
        prepare: ({media, text}) => ({title: previewText({text}) || 'Image + Text', media}),
      },
    }),

    // 3. Image + Image
    defineArrayMember({
      type: 'object',
      name: 'imagePair',
      title: 'Image + Image (side by side)',
      icon: ImagesIcon,
      fields: [
        defineField({
          name: 'images',
          title: 'Two images',
          type: 'array',
          of: [imageMember('Image')],
          validation: (Rule) => Rule.max(2),
        }),
      ],
      preview: {
        select: {media: 'images.0', second: 'images.1'},
        prepare: ({media}) => ({title: 'Image + Image', media}),
      },
    }),

    // 4. A single full width image (kept for simple inserts)
    defineArrayMember({
      type: 'image',
      title: 'Image (full width)',
      icon: ImageIcon,
      options: {hotspot: true},
      fields: [altField],
    }),
  ],
})
