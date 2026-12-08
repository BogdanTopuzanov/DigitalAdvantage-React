import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineArrayMember, defineField, defineType} from 'sanity'

import {articleBlockAltField} from './postContentBlockType'

export const postType = defineType({
  name: 'post',
  title: 'Blog: Articles & Posts',
  type: 'document',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Post Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      options: {
        source: 'title',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: {type: 'author'},
    }),
    defineField({
      name: 'mainImage',
      title: 'Main Feature Image',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative text for accessibility',
        }),
      ],
    }),
    defineField({
      name: 'categories',
      title: 'Categories & Tags',
      type: 'array',
      of: [defineArrayMember({type: 'reference', to: {type: 'category'}})],
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published Date',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Short Excerpt (Displayed on the Blog Listing Page)',
      type: 'text',
      rows: 3,
      description: 'The short preview text shown on the main /blog list',
    }),
    defineField({
      name: 'body',
      title: 'Full Article Content (Displayed on the Single Post Page)',
      type: 'blockContent',
      description: 'The complete article body with headings, images, and formatting',
    }),
    defineField({
      name: 'dateLabel',
      title: 'Date label (as written on the old site)',
      type: 'string',
      description: 'Example: Wednesday, 30 July 2025',
    }),
    defineField({
      name: 'order',
      title: 'Position in the blog list',
      type: 'number',
      description: '1 = first card on /blog',
    }),
    defineField({
      name: 'intro',
      title: 'Intro paragraph (also used as the blog card preview)',
      type: 'text',
      rows: 4,
      description: 'Up to ~200 characters; shown above the article body and on /blog',
    }),
    defineField({
      name: 'content',
      title: 'Article Blocks',
      type: 'array',
      of: [
        defineArrayMember({
          type: 'image',
          title: 'Image',
          options: {hotspot: true},
          fields: [articleBlockAltField],
        }),
        defineArrayMember({
          type: 'block',
          title: 'Text',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {decorators: [], annotations: []},
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      author: 'author.name',
      media: 'mainImage',
    },
    prepare(selection) {
      const {author} = selection
      return {...selection, subtitle: author && `by ${author}`}
    },
  },
})
