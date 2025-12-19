import path from 'node:path';
import fs from 'fs-extra';
import ejs from 'ejs';
import { camelCase, pascalCase, kebabCase } from 'change-case';

type FieldType =
  | 'string'
  | 'int'
  | 'float'
  | 'boolean'
  | 'datetime'
  | 'decimal'
  | 'uuid';

type ParsedField = {
  name: string;
  prismaType: string; // "String", "Int", ...
  optional: boolean;
};

const PRISMA_TYPE_MAP: Record<FieldType, string> = {
  string: 'String',
  int: 'Int',
  float: 'Float',
  boolean: 'Boolean',
  datetime: 'DateTime',
  decimal: 'Decimal',
  uuid: 'String', // você pode adicionar @db.Uuid depois se quiser
};

async function renderToFile(templatePath: string, outPath: string, data: any) {
  const tpl = await fs.readFile(templatePath, 'utf8');
  const result = ejs.render(tpl, data);
  await fs.outputFile(outPath, result, 'utf8');
}

async function ensureModuleInAppModule(
  appModulePath: string,
  moduleName: string,
  moduleImportPath: string,
) {
  if (!(await fs.pathExists(appModulePath))) return;

  let content = await fs.readFile(appModulePath, 'utf8');
  const importLine = `import { ${moduleName} } from '${moduleImportPath}';`;

  if (!content.includes(importLine)) {
    const lastImportMatch = content.match(/import .*?;\n/g);
    if (lastImportMatch && lastImportMatch.length > 0) {
      const lastImport = lastImportMatch[lastImportMatch.length - 1];
      if (!lastImport) return;
      const insertIndex = content.lastIndexOf(lastImport) + lastImport.length;
      content =
        content.slice(0, insertIndex) +
        importLine +
        '\n' +
        content.slice(insertIndex);
    } else {
      content = `${importLine}\n${content}`;
    }
  }

  const importsRegex = /imports:\s*\[([\s\S]*?)\]/m;
  const match = content.match(importsRegex);
  if (match) {
    const inner = match[1];

    if (!inner) return;

    const moduleRegex = new RegExp(`\\b${moduleName}\\b`);
    if (!moduleRegex.test(inner)) {
      const hasNewline = inner.includes('\n');
      if (!hasNewline) {
        const trimmed = inner.trim();
        const sep = trimmed.length ? ', ' : '';
        const newInner = ` ${trimmed}${sep}${moduleName} `;
        content = content.replace(importsRegex, `imports: [${newInner}]`);
      } else {
        const lines = inner.split('\n');
        let indent = '  ';
        for (let i = lines.length - 1; i >= 0; i -= 1) {
          const line = lines[i];
          if (line && line.trim()) {
            indent = line.match(/^(\s*)/)?.[1] ?? indent;
            break;
          }
        }
        const trailing = inner.endsWith('\n') ? '' : '\n';
        const newInner = `${inner}${trailing}${indent}${moduleName},`;
        content = content.replace(importsRegex, `imports: [${newInner}]`);
      }
    }
  }

  await fs.outputFile(appModulePath, content, 'utf8');
}

async function ensureTypeExport(typesIndexPath: string, typeFile: string) {
  const exportLine = `export * from './${typeFile}';`;
  let content = '';

  if (await fs.pathExists(typesIndexPath)) {
    content = await fs.readFile(typesIndexPath, 'utf8');
  }

  if (!content.includes(exportLine)) {
    const next = content
      ? `${content.trimEnd()}\n${exportLine}\n`
      : `${exportLine}\n`;
    await fs.outputFile(typesIndexPath, next, 'utf8');
  }
}

function parseFields(input: string): ParsedField[] {
  if (!input) return [];

  return input
    .split(',')
    .map((part) => part.trim())
    .filter(Boolean)
    .map((raw) => {
      // suporta sintaxe:
      // name:string
      // age?:int
      const match = raw.match(/^([a-zA-Z_][a-zA-Z0-9_]*)(\?)?:([a-zA-Z]+)$/);
      if (!match) {
        throw new Error(
          `Campo inválido: "${raw}". Use name:string ou age?:int`,
        );
      }

      const [, name, optionalMark, rawType] = match;
      if (!name || !rawType) {
        throw new Error(
          `Campo inválido: "${raw}". Use name:string ou age?:int`,
        );
      }
      const typeKey = rawType.toLowerCase() as FieldType;

      if (!PRISMA_TYPE_MAP[typeKey]) {
        throw new Error(
          `Tipo inválido: "${rawType}". Use string|int|float|boolean|datetime|decimal|uuid`,
        );
      }

      return {
        name,
        prismaType: PRISMA_TYPE_MAP[typeKey],
        optional: !!optionalMark,
      };
    });
}

export async function generateResource(
  name: string,
  opts: {
    fields: string;
  },
) {
  const names = {
    raw: name,
    pascal: pascalCase(name),
    camel: camelCase(name),
    kebab: kebabCase(name),
    pluralKebab: kebabCase(name) + 's',
  };

  const root = process.cwd();
  const templatesDir = path.join(root, 'tools/devkit/src/templates');
  const parsedFields = parseFields(opts.fields ?? '');

  const modulesDir = path.join(root, 'src', 'modules', names.pluralKebab);
  const moduleDtoDir = path.join(modulesDir, 'dto');
  const sharedRepoDir = path.join(root, 'src', 'shared', 'repository');
  const sharedRepoInterfacesDir = path.join(sharedRepoDir, 'interfaces');
  const sharedTypesDir = path.join(root, 'src', 'shared', 'types');
  const sharedSwaggerDir = path.join(
    root,
    'src',
    'shared',
    'swagger',
    'entities',
  );

  await renderToFile(
    path.join(templatesDir, 'create.dto.ts.ejs'),
    path.join(moduleDtoDir, `create-${names.kebab}.dto.ts`),
    {
      names,
      fields: parsedFields,
    },
  );

  await renderToFile(
    path.join(templatesDir, 'update.dto.ts.ejs'),
    path.join(moduleDtoDir, `update-${names.kebab}.dto.ts`),
    {
      names,
      fields: parsedFields,
    },
  );

  await renderToFile(
    path.join(templatesDir, 'type.ts.ejs'),
    path.join(sharedTypesDir, `${names.kebab}.type.ts`),
    {
      names,
      fields: parsedFields,
    },
  );

  await ensureTypeExport(
    path.join(sharedTypesDir, 'index.ts'),
    `${names.kebab}.type`,
  );

  await renderToFile(
    path.join(templatesDir, 'swagger.entity.ts.ejs'),
    path.join(sharedSwaggerDir, `${names.kebab}.entity.ts`),
    {
      names,
      fields: parsedFields,
    },
  );

  await renderToFile(
    path.join(templatesDir, 'interface.repository.ts.ejs'),
    path.join(
      sharedRepoInterfacesDir,
      `${names.kebab}.interface.repository.ts`,
    ),
    { names },
  );

  await renderToFile(
    path.join(templatesDir, 'repository.ts.ejs'),
    path.join(sharedRepoDir, `${names.kebab}.repository.ts`),
    { names },
  );

  await renderToFile(
    path.join(templatesDir, 'module.ts.ejs'),
    path.join(modulesDir, `${names.pluralKebab}.module.ts`),
    { names },
  );

  await ensureModuleInAppModule(
    path.join(root, 'src', 'app.module.ts'),
    `${names.pascal}sModule`,
    `@/modules/${names.pluralKebab}/${names.pluralKebab}.module`,
  );

  await renderToFile(
    path.join(templatesDir, 'service.ts.ejs'),
    path.join(modulesDir, `${names.pluralKebab}.service.ts`),
    { names },
  );

  await renderToFile(
    path.join(templatesDir, 'controller.ts.ejs'),
    path.join(modulesDir, `${names.pluralKebab}.controller.ts`),
    { names },
  );

  if (parsedFields.length > 0) {
    const prismaModelsDir = path.join(root, 'prisma', 'schema');
    const prismaOut = path.join(prismaModelsDir, `${names.kebab}.prisma`);

    await renderToFile(path.join(templatesDir, 'model.prisma.ejs'), prismaOut, {
      names,
      fields: parsedFields,
    });
  }
}
