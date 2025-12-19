import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import * as colors from 'colors';
import 'dotenv/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { apiReference } from '@scalar/nestjs-api-reference';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = new DocumentBuilder()
    .setTitle('Api Docs')
    .setDescription('Documentação da API')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);

  app.enableCors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }),
  );

  const OpenApiSpecification = app.use(
    '/docs',
    apiReference({
      content: document,
      theme: 'elysiajs',
    }),
  );
  await app.listen(process.env.PORT ?? 3333);

  console.log(
    colors.blue(
      `Sua aplicação está rodando em http://localhost:${process.env.PORT ?? 3333}`,
    ),
  );

  console.log(
    colors.blue(
      `Você pode acessar a documentação em http://localhost:${process.env.PORT ?? 3333}/docs`,
    ),
  );

  console.log(
    colors.blue(
      `Você também pode acessar o banco de dados em http://localhost:51212/`,
    ),
  );

  console.log(colors.rainbow(`Bem-vindo ao backend-boilerplate!`));
}
bootstrap();
