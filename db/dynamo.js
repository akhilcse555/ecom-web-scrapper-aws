// db/dynamo.js
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

const client = new DynamoDBClient({});
export const ddb = DynamoDBDocumentClient.from(client);

export async function putPrice(tableName, item) {
  const cmd = new PutCommand({
    TableName: tableName,
    Item: item
  });
  await ddb.send(cmd);
}
