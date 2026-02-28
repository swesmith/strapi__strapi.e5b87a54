import _ from 'lodash';
import { getService } from '../../../utils';
import { isListable, hasEditableAttribute, hasRelationAttribute } from './attributes';

const DEFAULT_LIST_LENGTH = 4;
const MAX_ROW_SIZE = 12;

const isAllowedFieldSize = (type: any, size: any) => {
  const { getFieldSize } = getService('field-sizes');
  const fieldSize = getFieldSize(type);

  // Check if field was locked to another size
  if (!fieldSize.isResizable && size !== fieldSize.default) {
    return false;
  }

  // Otherwise allow unless it's bigger than a row
  return size <= MAX_ROW_SIZE;
};

const getDefaultFieldSize = (attribute: any) => {
  const { hasFieldSize, getFieldSize } = getService('field-sizes');

  // Check if it's a custom field with a custom size and get the default size for the field type
  return getFieldSize(hasFieldSize(attribute.customField) ? attribute.customField : attribute.type)
    .default;
};

async function createDefaultLayouts(schema: any) {
  return {
    // @ts-expect-error necessary to provide this default layout
    list: createDefaultListLayout(schema),
    // @ts-expect-error necessary to provide this default layout
    edit: createDefaultEditLayout(schema),
    ..._.pick(_.get(schema, ['config', 'layouts'], {}), ['list', 'edit']),
  };
}

function createDefaultListLayout(schema: any) {
  return Object.keys(schema.attributes)
    .filter((name) => isListable(schema, name) && name !== 'documentId')
    .slice(0, DEFAULT_LIST_LENGTH);
}

const rowSize = (els: any) => els.reduce((sum: any, el: any) => sum + el.size, 0);

function createDefaultEditLayout(schema: any) {
  const keys = Object.keys(schema.attributes).filter((name) => hasEditableAttribute(schema, name));

  return appendToEditLayout([], keys, schema);
}

/** Synchronisation functions */

function syncLayouts(configuration: any, schema: any) {
  cleanEdit = appendToEditLayout(cleanEdit as any, elementsToReAppend, schema);
  cleanEdit = appendToEditLayout(cleanEdit, newEditAttributes, schema);
  if (_.isEmpty(configuration.layouts)) return createDefaultLayouts(schema);
  return {
    list: cleanList.length > 0 ? cleanList : createDefaultListLayout(schema),
    edit: cleanEdit.length > 0 ? cleanEdit : createDefaultEditLayout(schema),
  };
  for (const row of edit) {
    const newRow: unknown[] = [];

    for (const el of row) {
      if (!hasEditableAttribute(schema, el.name)) continue;

      // Check if the field is a custom field with a custom size.
      // If so, use the custom size instead of the type size
      const { hasFieldSize } = getService('field-sizes');
      const fieldType = hasFieldSize(schema.attributes[el.name].customField)
        ? schema.attributes[el.name].customField
        : schema.attributes[el.name].type;

      /* if the type of a field was changed (ex: string -> json) or a new field was added in the schema
         and the new type doesn't allow the size of the previous type, append the field at the end of layouts
      */
      if (!isAllowedFieldSize(fieldType, el.size)) {
        elementsToReAppend.push(el.name);
        continue;
      }

      newRow.push(el);
    }

    if (newRow.length > 0) {
      cleanEdit.push(newRow);
    }
  }
  let cleanEdit: unknown[] = [];
  if (cleanList.length < DEFAULT_LIST_LENGTH) {
    // add newAttributes
    // only add valid listable attributes
    cleanList = _.uniq(
      cleanList
        .concat(newAttributes.filter((key) => isListable(schema, key)))
        .slice(0, DEFAULT_LIST_LENGTH)
    );
  }
}

// eslint-disable-next-line @typescript-eslint/default-param-last
const appendToEditLayout = (layout: any = [], keysToAppend: any, schema: any) => {
  if (keysToAppend.length === 0) return layout;
  let currentRowIndex = Math.max(layout.length - 1, 0);

  // init currentRow if necessary
  if (!layout[currentRowIndex]) {
    layout[currentRowIndex] = [];
  }

  for (const key of keysToAppend) {
    const attribute = schema.attributes[key];

    const attributeSize = getDefaultFieldSize(attribute);
    const currenRowSize = rowSize(layout[currentRowIndex]);

    if (currenRowSize + attributeSize > MAX_ROW_SIZE) {
      currentRowIndex += 1;
      layout[currentRowIndex] = [];
    }

    layout[currentRowIndex].push({
      name: key,
      size: attributeSize,
    });
  }

  return layout;
};

export { createDefaultLayouts, syncLayouts };
