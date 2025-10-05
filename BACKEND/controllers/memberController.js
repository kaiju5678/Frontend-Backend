import database from "../services/database.js";
import bcrypt from "bcrypt"
import jwt from "jsonwebtoken"
import dotenv from 'dotenv';
import multer from "multer";

// upload part
// กำหนดตำแหน่งที่จะเก็บ file ที่ upload --> img_mem
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, 'img_mem')
    },
    // กำหนดชื่อ file
    filename: function (req, file, cb) {
        const filename = `${req.body.memEmail}.jpg`
        cb(null, filename)
    }
})
// จำกัดประเภทของไฟล์ที่อัปโหลด
const upload = multer({
    storage: storage,
}).single('file');

//ส่วน Upload File
export async function uploadMember(req, res) {
   console.log("Upload Member Image")
    upload(req, res, (err) => {
        if (err) {
            return res.status(400).json({ message: err.message });
        }
        res.status(200).json({ message: 'File uploaded successfully!' });
    });
}


export async function logoutMember(req, res) {
    console.log(`GET /logoutMembers is Requested`);
    try {
        res.clearCookie('token', {
            // maxAge:3600000, //3,600,000 ms --> 60 minute -->1hr,
            httpOnly: true, // ป้องกันการเข้าถึง Token ผ่าน JavaScript (ป้องกัน XSS)
            secure: true,
            sameSite: 'strict' // ป้องกันส่ง Cookie ข้าม Domain
        })
        res.json({ message: `Logout Fail`, logout: false })
    } catch (err) {
        return res.json({ message: err.message });
    }
    
}

export async function getMembers(req, res) {
    console.log(`GET /Members is Requested`);
    const token = req.cookies.token
    if (!token) {
        return res.json({ message: "No member", login: false })
    }
    try {
        const secret_key = process.env.SECRET_KEY //อ่านค่าจาก ENV
        const member = jwt.verify(token, secret_key) //ตรวจสอบ Token
        console.log(member);
        return res.json({ 
            memEmail: member.memEmail,
            memName: member.memName,
            dutyId: member.dutyId,
            login: true 
        })
    }
    catch (err) {
        console.log(err.message);
        return res.json({ message: `The information was falsified`, login: false })
    }
}

export async function postMember(req, res) {
    console.log(`POST /Member is Requested`);
    const bodyData = req.body;
    try {
        if (!bodyData.memEmail || !bodyData.memName) {
            return res.json({ message: `ERROR memEmail and memName is required.` });
        }

        const chkRow = await database.query({
            text: `SELECT * FROM members WHERE "memEmail" = $1`,
            values: [req.body.memEmail]
        });
        if (chkRow.rowCount != 0) {
            return res.json({ message: `ERROR memEmail ${req.body.memEmail} is exists.` });
        }

        const pwd = req.body.password
        const saltround = 11;
        const pwdHash = await bcrypt.hash(pwd, saltround)
        const result = await database.query({
            text: ` INSERT INTO "members" ("memEmail","memName","memHash") 
                        VALUES ($1, $2, $3) `,
            values: [
                req.body.memEmail,
                req.body.memName,
                // req.body.memHash,
                pwdHash
            ]
        });
        bodyData.createDate = new Date()
        bodyData.message = "Regist Success"
        bodyData.regist = true
        res.json(bodyData);
    }
    catch (err) {
        return res.json({ message: err.message, regist: false });
    }
}

export async function loginMember(req, res) {
    console.log(`POST /loginMembers is Requested`);
    const bodyData = req.body;
    try {
        if (!bodyData.loginName || !bodyData.password) {
            return res.json({ message: `ERROR memEmail and memName is required.` });
        }
        const result = await database.query({
            text: `SELECT * FROM members WHERE "memEmail" = $1`,
            values: [req.body.loginName]
        });
        if (result.rowCount == 0) {
            return res.json({ message: `Login Fail`, login: false });
        }
        const loginOk = await bcrypt.compare(req.body.password, result.rows[0].memHash)
        //login สำเร็จแล้ว
        if (loginOk) {
            // ********สร้าง Token****
            // กำหนด Payload ของ Token
            const theuser = {
                memEmail: result.rows[0].memEmail,
                memName: result.rows[0].memName,
                dutyId: result.rows[0].dutyId
            }
            const secret_key = process.env.SECRET_KEY //อ่านค่าจาก ENV
            const token = jwt.sign(theuser, secret_key, { expiresIn: '1h' }) //สร้าง Token
            // สร้าง Cookie
            res.cookie('token', token, {
                maxAge: 3600000, //3,600,000 ms --> 60 minute -->1hr,
                httpOnly: true, // ป้องกันการเข้าถึง Token ผ่าน JavaScript (ป้องกัน XSS)
                secure: true,
                sameSite: 'strict' // ป้องกันส่ง Cookie ข้าม Domain
            })
            res.json({ message: `Login Success`, login: true })

        }
        else {
            res.clearCookie('token', {
                // maxAge:3600000, //3,600,000 ms --> 60 minute -->1hr,
                httpOnly: true, // ป้องกันการเข้าถึง Token ผ่าน JavaScript (ป้องกัน XSS)
                secure: true,
                sameSite: 'strict' // ป้องกันส่ง Cookie ข้าม Domain
            })
            res.json({
                message: "Login Fail", login: false
            })
        }


    } catch (err) {
        return res.json({
            message: err.message
        });
    }
};
