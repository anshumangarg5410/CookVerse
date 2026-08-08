import {Router} from 'express'

const router = Router()

router.post("/loadBackend", (req, res) => {
    res.send("Backend Loaded");
})

export default router