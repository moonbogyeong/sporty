// 종목 데이터를 DynamoDB 테이블에 넣는 스크립트
// 사용법: node seed/seed.mjs
// (사전: sam deploy 로 테이블이 생성돼 있어야 하고, AWS 자격증명이 설정돼 있어야 함)

import { readFile } from 'node:fs/promises'
import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, BatchWriteCommand } from '@aws-sdk/lib-dynamodb'

const TABLE_NAME = process.env.TABLE_NAME || 'SportySports'
const REGION = process.env.AWS_REGION || 'ap-southeast-2'

const client = new DynamoDBClient({ region: REGION })
const ddb = DynamoDBDocumentClient.from(client)

const data = JSON.parse(
  await readFile(new URL('./sports-seed.json', import.meta.url), 'utf-8')
)

// DynamoDB BatchWrite는 한 번에 최대 25개까지 가능
const chunks = []
for (let i = 0; i < data.length; i += 25) {
  chunks.push(data.slice(i, i + 25))
}

for (const chunk of chunks) {
  await ddb.send(
    new BatchWriteCommand({
      RequestItems: {
        [TABLE_NAME]: chunk.map((item) => ({ PutRequest: { Item: item } })),
      },
    })
  )
}

console.log(`완료: ${data.length}개 종목을 "${TABLE_NAME}" 테이블(${REGION})에 넣었습니다.`)
