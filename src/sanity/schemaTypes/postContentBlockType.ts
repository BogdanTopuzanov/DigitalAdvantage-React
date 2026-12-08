import {defineArrayMember, defineField, defineType} from 'sanity'

// Block types for the "Article Blocks" list.
// NOTE: Studio validates every member of an array against the *registered top-level
// types only*, so `content` must use `block` + `image` + inline members declared
// right inside the field — a custom object type referenced by name can be reported
// as "Item of type object not valid for this list" depending on the Studio build.

export const articleBlockAltField = defineField({
  name: 'alt',
  title: 'Alternative text',
  type: 'string',
})

