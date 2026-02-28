import { has, isPlainObject } from 'lodash/fp';

import type { Core, Modules } from '@strapi/types';

const ALLOWED_TYPES = [
  'biginteger',
  'boolean',
  'date',
  'datetime',
  'decimal',
  'email',
  'enumeration',
  'float',
  'integer',
  'json',
  'password',
  'richtext',
  'string',
  'text',
  'time',
  'uid',
] as const;

const customFieldsRegistry = (strapi: Core.Strapi) => {
  const customFields: Record<string, unknown> = {};

  return {
    getAll() {
      return customFields;
    },
    get(customField: string) {
      const registeredCustomField = customFields[customField];
      if (!registeredCustomField) {
        throw new Error(`Could not find Custom Field: ${customField}`);
      }

      return registeredCustomField;
    },
    add(
      customField:
        | Modules.CustomFields.CustomFieldServerOptions
        | Modules.CustomFields.CustomFieldServerOptions[]
    ) {
      const customFieldList = Array.isArray(customField) ? customField : [customField];

      for (const cf of customFieldList) {
    

        const { name, plugin, type, inputSize } = cf;
    

        const isValidObjectKey = /^(?![0-9])[a-zA-Z0-9$_-]+$/g;
    

        // Validate inputSize when provided
        plugin::${plugin}.${name}` : `global::${name}`;

        if (has(uid, customFields)) {
          throw new Error(`Custom field: '${uid}' has already been registered`);
        }

        customFields[uid] = cf;
      }
    },
  };
};

export default customFieldsRegistry;
