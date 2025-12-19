import { Command } from 'commander';
import prompts from 'prompts';
import { pascalCase } from 'change-case';
import { generateResource } from './res';

type ResOptions = {
  fields?: string;
};

export async function runInteractiveWizard(initialName?: string) {
  // 1) Perguntar nome do recurso (se não vier)
  const nameAnswer =
    initialName ??
    (
      await prompts({
        type: 'text',
        name: 'resourceName',
        message: 'Nome do recurso (ex: User, BillingPlan):',
        validate: (value) =>
          value.trim().length > 0 || 'Coloca um nome decente aí 😎',
      })
    ).resourceName;

  const pascal = pascalCase(nameAnswer);
  console.log(`\n✨ Criando resource ${pascal}\n`);

  // 2) Wizard dos fields
  const fields: { name: string; type: string; optional: boolean }[] = [];

  console.log('\n🧩 Vamos definir os campos do modelo Prisma.');
  console.log('   (enter vazio pra terminar)\n');

  while (true) {
    const fieldBase = await prompts([
      {
        type: 'text',
        name: 'fieldName',
        message: 'Nome do campo (ex: name, age):',
      },
    ]);

    const fieldName = fieldBase.fieldName?.trim();

    if (!fieldName) {
      // acabou
      break;
    }

    const { fieldType, optional } = await prompts([
      {
        type: 'select',
        name: 'fieldType',
        message: `Tipo do campo '${fieldName}':`,
        choices: [
          { title: 'String', value: 'string' },
          { title: 'Int', value: 'int' },
          { title: 'Float', value: 'float' },
          { title: 'Boolean', value: 'boolean' },
          { title: 'DateTime', value: 'datetime' },
          { title: 'Decimal', value: 'decimal' },
          { title: 'UUID (String @db.Uuid)', value: 'uuid' },
        ],
        initial: 0,
      },
      {
        type: 'toggle',
        name: 'optional',
        message: 'Campo opcional?',
        initial: false,
        active: 'sim',
        inactive: 'não',
      },
    ]);

    fields.push({ name: fieldName, type: fieldType, optional });

    console.log(
      `   ➕ Campo adicionado: ${fieldName}${optional ? '?' : ''}:${fieldType}`,
    );
  }

  // transformar fields no formato do seu generateResource: "name:string, age?:int"
  const fieldsString = fields
    .map((f) => `${f.name}${f.optional ? '?' : ''}:${f.type}`)
    .join(', ');

  console.log('\n📦 Campos finais:', fieldsString || '(nenhum definido)');

  const finalOptions: ResOptions = {
    fields: fieldsString,
  };

  return {
    finalName: nameAnswer,
    finalOptions,
  };
}

const program = new Command();

program
  .name('Devkit')
  .description('A CLI tool for backend development')
  .version('1.0.0');

program
  .command('res')
  .argument('[name]', 'Nome do recurso (ex: User, BillingPlan)')
  .action(async (name) => {
    const options = await runInteractiveWizard(name);
    await generateResource(options.finalName, {
      fields: options.finalOptions.fields!,
    });
  });

program.parse();
