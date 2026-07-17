import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { join } from 'path';
import { UsersModule } from './users/users.module';
import { TicketsModule } from './tickets/tickets.module';
import { CommentsModule } from './comments/comments.module';

function buildMongoUri(configService: ConfigService): string {
  const uri = configService.get<string>('MONGO_URI');
  if (uri) {
    return uri;
  }

  const username = configService.get<string>('MONGO_USERNAME');
  const password = configService.get<string>('MONGO_PASSWORD');
  const host = configService.get<string>('MONGO_HOST');
  const database = configService.get<string>(
    'MONGO_DATABASE',
    'ticket-management',
  );

  if (!username || !password || !host) {
    throw new Error(
      'Set MONGO_URI or MONGO_USERNAME, MONGO_PASSWORD, and MONGO_HOST in .env',
    );
  }

  return `mongodb+srv://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}/${database}?retryWrites=true&w=majority&appName=TicketManagement`;
}

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: join(__dirname, '..', '.env'),
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: buildMongoUri(configService),
      }),
      inject: [ConfigService],
    }),
    UsersModule,
    TicketsModule,
    CommentsModule,
  ],
})
export class AppModule {}
