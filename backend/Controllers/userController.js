
const mongoose = require('mongoose');
const axios = require("axios");



const getData = async(req,res)=>{
     const postalcode = req.params.postal
    try{

        //works for SG postal
        const response = await axios.get(`https://www.onemap.gov.sg/api/common/elastic/search?searchVal=${postalcode}&returnGeom=Y&getAddrDetails=Y`)
        res.json(response.data)
    }catch(err){
        res.json(err)
    }

}
module.exports = {getData}