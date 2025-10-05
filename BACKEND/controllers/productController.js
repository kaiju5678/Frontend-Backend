import database from '../services/database.js';

export async function getAllProduct(req, res) {
    console.log(`GET /products is Requested`);
    try {
        const strQry = `SELECT p.*,
                        (
                            SELECT ROW_TO_JSON(brand_obj)
                            FROM (SELECT "brandId","brandName"
                                    FROM brands
                                    WHERE "brandId" = p."brandId")brand_obj
                        ) AS brand,
                        (
                            SELECT ROW_TO_JSON(pdt_obj)
                            FROM (SELECT "pdTypeId","pdTypeName"
                                    FROM "pdTypes"
                                    WHERE "pdTypeId" = p."pdTypeId")pdt_obj
                        ) AS pdt

                        FROM products p`;
        const result = await database.query(strQry);
        return res.status(200).json(result.rows)
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
}

export async function getProductById(req, res) {
    console.log(`GET /products/:id is Requested`);
    try {
        const result = await database.query({
            text: `SELECT p.*,
                        (
                            SELECT ROW_TO_JSON(brand_obj)
                            FROM (SELECT "brandId","brandName"
                                    FROM brands
                                    WHERE "brandId" = p."brandId")brand_obj
                        ) AS brand,
                        (
                            SELECT ROW_TO_JSON(pdt_obj)
                            FROM (SELECT "pdTypeId","pdTypeName"
                                    FROM "pdTypes"
                                    WHERE "pdTypeId" = p."pdTypeId")pdt_obj
                        ) AS pdt

                        FROM products p
                        WHERE p."pdId" = $1`,
            values: [req.params.id]
        });
        return res.status(200).json(result.rows)
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
}


export async function postProduct(req, res) {
    console.log(`POST /products is Requested`);
    const bodyData = req.body;
    try {
        if (!bodyData.pdId || !bodyData.pdName) {
            return res.status(422).json({ message: `ERROR pdId and pdName is required.` });
        }

        const chkRow = await database.query({
            text: `SELECT * FROM products WHERE "pdId" = $1`,
            values: [bodyData.pdId]
        });
        if (chkRow.rowCount != 0) {
            return res.status(409).json({ message: `ERROR pdId ${req.body.pdId} is exists.` });
        }

        const result = await database.query({
            text: ` INSERT INTO "products" ("pdId","pdName","pdPrice","pdTypeId","brandId") 
                        VALUES ($1, $2, $3, $4, $5) `,
            values: [
                req.body.pdId,
                req.body.pdName,
                req.body.pdPrice,
                req.body.pdTypeId,
                req.body.brandId
            ]
        });
        bodyData.createDate = new Date()
        bodyData.message = "ok"
        res.status(201).json(bodyData);
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

export async function putProduct(req, res) {
    console.log(`PUT /products is Requested`);
    try {
        const bodyData = req.body;
        const result = await database.query({
            text: ` UPDATE "products"
                    SET "pdName" = $1, 
                        "pdPrice" = $2,
                        "pdRemark" = $3, 
                        "pdTypeId" = $4,
                        "brandId" = $5
                    WHERE "pdId" = $6`,
            values: [
                bodyData.pdName,
                bodyData.pdPrice,
                bodyData.pdRemark,
                bodyData.pdTypeId,
                bodyData.brandId,
                req.params.id
            ]
        })
        if( result.rowCount === 0) {
            return res.status(404).json({ message: `ERROR pdId ${req.params.id} is not found.` });    
        }
        const datetime = new Date();
        bodyData.updateDate = datetime;
        bodyData.message = "ok";
        return res.status(201).json(bodyData);
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

export async function deleteProduct(req, res) {
    console.log(`DELETE /products ${req.params.id} is Requested`);
    try {
        const bodyData = req.body;
        const result = await database.query({
            text: ` DELETE FROM "products"
                    WHERE "pdId" = $1`,
            values: [req.params.id]
        });
        if (result.rowCount === 0) {
            return res.status(404).json({ message: `ERROR pdId ${req.params.id} is not found.` });
        }
        return res.status(204).send();
    }
    catch (err) {
        return res.status(500).json({ message: err.message });
    }
}

export async function getProductByBrandId(req, res){
    console.log(`GET /products/brands/id is Requested`);
    try {
        const result = await database.query({
            text: `SELECT p.*,
                        (
                            SELECT ROW_TO_JSON(pdt_obj)
                            FROM (SELECT "pdTypeId","pdTypeName"
                                    FROM "pdTypes"
                                    WHERE "pdTypeId" = p."pdTypeId")pdt_obj
                        ) AS pdt
                        FROM products p
                        WHERE p."brandId" ILIKE $1`,
            values: [req.params.id]
        });
        return res.status(200).json(result.rows);
    }
    catch (err) {
        return res.status(500).json({
            message: err.message
        });
    }
}

export const getThreeProduct = async (req, res) => {
  console.log("GET /Three products is Requested!!");
  try {
    const strQry = ` SELECT p.* ,
                      (
                        SELECT row_to_json(brand_obj)
                        FROM ( SELECT "brandId","brandName"
                              FROM brands
                              WHERE "brandId" = p."brandId" )brand_obj
                      ) AS brand,
                      (
                        SELECT row_to_json(pdt_obj)
                        FROM ( SELECT "pdTypeId","pdTypeName"
                              FROM "pdTypes"	
                              WHERE "pdTypeId"=p."pdTypeId" )pdt_obj
                      )AS pdt
                      FROM products p ORDER BY "pdId"
                      OFFSET 0 LIMIT 3`;

    const result = await database.query(strQry);
    console.log(result.rows);
    return res.status(200).json(result.rows);
  } catch (err) {
    console.log("Server get Error", err);
    return res.status(500).json({
      message: "Internal Server Error",
      error: err.message,
    });
  }
};