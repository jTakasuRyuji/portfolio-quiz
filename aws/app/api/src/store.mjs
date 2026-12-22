import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';

export class MemoryQuizStore {
  constructor(initialItems = []) {
    this.kind = 'memory';
    this.items = new Map();
    for (const item of initialItems) {
      this.items.set(item.id, structuredClone(item));
    }
  }

  async list() {
    return [...this.items.values()].sort((a, b) =>
      String(b.loadedAt || '').localeCompare(String(a.loadedAt || '')),
    );
  }

  async get(id) {
    const item = this.items.get(id);
    return item ? structuredClone(item) : null;
  }

  async put(quizSet) {
    const stored = structuredClone(quizSet);
    this.items.set(stored.id, stored);
    return stored;
  }

  async delete(id) {
    return this.items.delete(id);
  }
}

export class DynamoDBQuizStore {
  constructor({ tableName, region = 'ap-northeast-1', endpoint } = {}) {
    if (!tableName) {
      throw new Error('QUIZ_TABLE_NAME is required for DynamoDBQuizStore');
    }
    this.kind = endpoint ? 'dynamodb-localstack' : 'dynamodb';
    this.tableName = tableName;

    const clientConfig = { region };
    if (endpoint) {
      clientConfig.endpoint = endpoint;
      if (!process.env.AWS_ACCESS_KEY_ID || !process.env.AWS_SECRET_ACCESS_KEY) {
        clientConfig.credentials = {
          accessKeyId: 'test',
          secretAccessKey: 'test',
        };
      }
    }

    const client = new DynamoDBClient(clientConfig);
    this.docClient = DynamoDBDocumentClient.from(client, {
      marshallOptions: { removeUndefinedValues: true },
    });
  }

  async list() {
    const items = [];
    let exclusiveStartKey;

    do {
      const response = await this.docClient.send(
        new ScanCommand({
          TableName: this.tableName,
          ExclusiveStartKey: exclusiveStartKey,
        }),
      );
      if (response.Items) {
        items.push(...response.Items);
      }
      exclusiveStartKey = response.LastEvaluatedKey;
    } while (exclusiveStartKey);

    return items.sort((a, b) =>
      String(b.loadedAt || '').localeCompare(String(a.loadedAt || '')),
    );
  }

  async get(id) {
    const response = await this.docClient.send(
      new GetCommand({
        TableName: this.tableName,
        Key: { id },
      }),
    );
    return response.Item || null;
  }

  async put(quizSet) {
    await this.docClient.send(
      new PutCommand({
        TableName: this.tableName,
        Item: quizSet,
      }),
    );
    return quizSet;
  }

  async delete(id) {
    const response = await this.docClient.send(
      new DeleteCommand({
        TableName: this.tableName,
        Key: { id },
        ReturnValues: 'ALL_OLD',
      }),
    );
    return Boolean(response.Attributes);
  }
}

export function createStoreFromEnv(env = process.env) {
  const tableName = env.QUIZ_TABLE_NAME;
  const endpoint =
    env.DYNAMODB_ENDPOINT ||
    env.AWS_ENDPOINT_URL ||
    (env.LOCALSTACK_HOSTNAME
      ? `http://${env.LOCALSTACK_HOSTNAME}:${env.EDGE_PORT || 4566}`
      : undefined);
  const region = env.AWS_REGION || 'ap-northeast-1';

  if (tableName) {
    return new DynamoDBQuizStore({ tableName, region, endpoint });
  }
  return new MemoryQuizStore();
}
