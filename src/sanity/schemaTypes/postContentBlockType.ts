import {defineArrayMember, defineField, defineType} from 'sanity'

export const postContentBlockType = defineType({
  name: 'postContent',
  title: 'Article Block',
  type: 'object',
  fields: [
    defineField({name: 'kind', title: 'Type', type: 'string', hidden: true}),
    defineField({
      name: 'blocks',
      title: 'Text',
      type: 'array',
      of: [defineArrayMember({type: 'block'})],
    }),
  ],
})
