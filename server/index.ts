import express from 'express'
import { fileURLToPath } from 'node:url'
import { createAuthApi } from './auth/router.ts'

const app = createAuthApi(process.env)
app.use(express.static(fileURLToPath(new URL('../dist/', import.meta.url))))
const port = Number(process.env.PORT || 3000)
app.listen(port, () => console.log(`Expense Tracker is listening on port ${port}`))
