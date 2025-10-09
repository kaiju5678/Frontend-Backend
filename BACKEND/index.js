import express from 'express';
// import pkg from "pg"
import database from './services/database.js';
import dotenv from 'dotenv';
import bodyParser from 'body-parser';
import productRoute from './routes/productRoute.js';
import cors from 'cors';
import memberRoute from './routes/memberRoute.js';
import cookieParser from 'cookie-parser';
import cartRoute from './routes/cartRoute.js';
import swaggerUi from 'swagger-ui-express';
import yaml from 'yaml';
import fs from 'fs';


dotenv.config();

const app = express();
const port = process.env.PORT

const swaggerfile = fs.readFileSync('services/swagger.yaml', 'utf8');
const swaggerDoc = yaml.parse(swaggerfile);
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDoc));

app.use(cors({
    origin:['http://localhost:5173','http://127.0.0.1:5173', 
            'http://localhost', 'http://127.0.0.1', 
            'http://localhost:4173','http://127.0.0.1:4173'], //Domain ของ Frontend
    methods:['GET','POST','PUT','DELETE'], //Method ที่อนุญาต
    credentials:true  //ให้ส่งข้อมูล Header+Cookie ได้
}))

app.use(cookieParser());

app.use("/img_pd",express.static("img_pd"))
app.use("/img_mem",express.static("img_mem"))
app.use(bodyParser.json()); 
app.use(cartRoute);
app.use(productRoute);
app.use(memberRoute);

app.listen(port, () => {
  console.log(`Server is running on PORT: ${port}`);
});

app.get('/', (req, res) => {
  console.log(`GET / is Requested`);
  res.status(200).json({
    message: 'ok'});
});