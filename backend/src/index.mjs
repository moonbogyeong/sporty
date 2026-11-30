// SPORTY Lambda 함수
// API Gateway로 들어온 요청을 받아 DynamoDB를 읽고 씁니다.
//   GET    /sports            -> 전체 종목 목록
//   GET    /sports/{id}       -> 특정 종목 상세
//   GET    /places            -> 체험(시설/강습) 목록
//   GET    /saves/{userId}    -> 사용자의 저장 목록(진단 결과 + 관심 체험)
//   POST   /saves/{userId}    -> 저장 추가/갱신  (body: {sk, data})
//   DELETE /saves/{userId}/{sk} -> 저장 삭제

import { DynamoDBClient } from '@aws-sdk/client-dynamodb'
import {
  DynamoDBDocumentClient, ScanCommand, GetCommand,
  QueryCommand, PutCommand, DeleteCommand,
} from '@aws-sdk/lib-dynamodb'

const ddb = DynamoDBDocumentClient.from(new DynamoDBClient({}))
const TABLE_NAME = process.env.TABLE_NAME
const PLACES_TABLE = process.env.PLACES_TABLE
const SAVES_TABLE = process.env.SAVES_TABLE

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
}
const ok = (body) => ({ statusCode: 200, headers, body: JSON.stringify(body) })
const fail = (code, msg) => ({ statusCode: code, headers, body: JSON.stringify({ message: msg }) })

export const handler = async (event) => {
  try {
    const path = event.resource || event.path || ''
    const method = event.httpMethod || 'GET'
    const p = event.pathParameters || {}

    // ---- 저장(saves) ----
    if (path.startsWith('/saves')) {
      const userId = decodeURIComponent(p.userId || '')
      if (!userId) return fail(400, 'userId가 필요합니다.')

      if (method === 'GET') {
        const res = await ddb.send(new QueryCommand({
          TableName: SAVES_TABLE,
          KeyConditionExpression: 'userId = :u',
          ExpressionAttributeValues: { ':u': userId },
        }))
        return ok(res.Items || [])
      }
      if (method === 'POST') {
        let raw = event.body || '{}'
        if (event.isBase64Encoded) raw = Buffer.from(raw, 'base64').toString('utf-8')
        let body
        try {
          body = JSON.parse(raw)
        } catch {
          return fail(400, `잘못된 요청 형식입니다. raw=${raw.slice(0, 120)}`)
        }
        if (!body.sk) return fail(400, 'sk가 필요합니다.')
        const item = {
          userId,
          sk: String(body.sk),
          payload: body.data ?? {},   // 'data'는 DynamoDB 예약어 회피 위해 payload로 저장
          savedAt: new Date().toISOString(),
        }
        await ddb.send(new PutCommand({ TableName: SAVES_TABLE, Item: item }))
        return ok(item)
      }
      if (method === 'DELETE') {
        const sk = decodeURIComponent(p.sk || '')
        if (!sk) return fail(400, 'sk가 필요합니다.')
        await ddb.send(new DeleteCommand({ TableName: SAVES_TABLE, Key: { userId, sk } }))
        return ok({ deleted: sk })
      }
      return fail(405, '허용되지 않은 메서드입니다.')
    }

    // ---- 체험 목록 ----
    if (path.startsWith('/places')) {
      const res = await ddb.send(new ScanCommand({ TableName: PLACES_TABLE }))
      const items = (res.Items || []).sort((a, b) => a.id.localeCompare(b.id))
      return ok(items)
    }

    // ---- 종목 상세 ----
    if (p.id) {
      const res = await ddb.send(new GetCommand({ TableName: TABLE_NAME, Key: { id: p.id } }))
      if (!res.Item) return fail(404, '종목을 찾을 수 없습니다.')
      return ok(res.Item)
    }

    // ---- 종목 목록 ----
    const res = await ddb.send(new ScanCommand({ TableName: TABLE_NAME }))
    const items = (res.Items || []).sort((a, b) => a.name.localeCompare(b.name, 'ko'))
    return ok(items)
  } catch (err) {
    console.error(err)
    // 디버그: 원인 파악을 위해 에러 메시지를 임시로 반환 (원인 확인 후 되돌림)
    return fail(500, `오류: ${err.name} - ${err.message}`)
  }
}
