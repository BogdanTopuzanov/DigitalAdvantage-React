import {DocumentTextIcon} from '@sanity/icons/DocumentText'
import {defineArrayMember, defineField, defineType} from 'sanity'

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
      name: 'order',
      title: 'Order on the blog page',
      type: 'number',
      description:
        'Lower numbers come first (1 = top). Leave empty to keep the post after all numbered ones. Posts with the same number are sorted by date.',
      validation: (Rule) => Rule.integer().min(0),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published Date',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'dateLabel',
      title: 'Date shown on the site (overrides Published Date when filled)',
      type: 'string',
      description:
        'Optional. Shown exactly as typed, e.g. "Wednesday, 30 July 2025". Leave empty to use the Published Date.',
    }),
    defineField({
      name: 'excerpt',
      title: 'Short Excerpt (legacy — not used on the Blog Listing Page any more)',
      type: 'text',
      rows: 3,
      readOnly: true,
      hidden: true,
      description:
        'Deprecated. The /blog listing now shows the first 200 characters of the article text automatically.',
    }),
    defineField({
      name: 'content',
      title: 'Article Blocks (recommended)',
      type: 'postContent',
      description:
        'Build the page top-to-bottom: text, image on the left, image on the right. If this is empty, the older "Full Article Content" field below is used.',
    }),
    defineField({
      name: 'body',
      title: 'Full Article Content (legacy — used if Article Blocks is empty)',
      type: 'blockContent',
      description: 'The complete article body with headings, images, and formatting',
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
