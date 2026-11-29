// 종목·체험 데이터를 DynamoDB 테이블에 넣는 스크립트
// 사용법: node seed.mjs   (두 테이블을 모두 채움)
// (사전: sam deploy 로 테이블 생성 + AWS 자격증명 설정)

import { readFile } from 'node:fs/promises'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, BatchWriteCommand } from '@aws-sdk/lib-dynamodb'

const REGION = process.env.AWS_REGION || 'ap-southeast-2'
const client = new DynamoDBClient({ region: REGION })
const ddb = DynamoDBDocumentClient.from(client)

async function seedTable(tableName, jsonFile) {
  const data = JSON.parse(await readFile(new URL(jsonFile, import.meta.url), 'utf-8'))
  for (let i = 0; i < data.length; i += 25) {
    const chunk = data.slice(i, i + 25)
    await ddb.send(
      new BatchWriteCommand({
        RequestItems: { [tableName]: chunk.map((item) => ({ PutRequest: { Item: item } })) },
      })
    )
  }
  console.log(`완료: ${data.length}개를 "${tableName}" 테이블(${REGION})에 넣었습니다.`)
}

await seedTable(process.env.TABLE_NAME || 'SportySports', './sports-seed.json')
await seedTable(process.env.PLACES_TABLE || 'SportyPlaces', './places-seed.json')
