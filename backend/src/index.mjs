// SPORTY Lambda 함수
// API Gateway로 들어온 요청을 받아 DynamoDB에서 종목 데이터를 조회합니다.
//   GET /sports        -> 전체 종목 목록
//   GET /sports/{id}   -> 특정 종목 상세

import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import { DynamoDBDocumentClient, ScanCommand, GetCommand } from '@aws-sdk/lib-dynamodb'

const client = new DynamoDBClient({})
const ddb = DynamoDBDocumentClient.from(client)
const TABLE_NAME = process.env.TABLE_NAME

// 브라우저(다른 주소)에서 호출을 허용하기 위한 CORS 헤더
const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}

export const handler = async (event) => {
  try {
    const id = event.pathParameters?.id

    // GET /sports/{id} - 상세 조회
    if (id) {
      const res = await ddb.send(
        new GetCommand({ TableName: TABLE_NAME, Key: { id } })
      )
      if (!res.Item) {
        return { statusCode: 404, headers, body: JSON.stringify({ message: '종목을 찾을 수 없습니다.' }) }
      }
      return { statusCode: 200, headers, body: JSON.stringify(res.Item) }
    }

    // GET /sports - 전체 목록
    const res = await ddb.send(new ScanCommand({ TableName: TABLE_NAME }))
    const items = (res.Items || []).sort((a, b) => a.name.localeCompare(b.name, 'ko'))
    return { statusCode: 200, headers, body: JSON.stringify(items) }
  } catch (err) {
    console.error(err)
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ message: '서버 오류가 발생했습니다.' }),
    }
  }
}
