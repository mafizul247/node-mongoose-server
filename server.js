const http = require("node:http");
const url = require("url");
const fs = require("fs");
const { MongoClient, ServerApiVersion, ObjectId } = require('mongodb');
const dns = require("dns");
const { buffer } = require("node:stream/consumers");
dns.setServers(["1.1.1.1", "8.8.8.8"]);


const port = process.env.PORT || 5000;

/* const posts = [
    {
        "id": 1,
        "authorName": "J.K. Rowling",
        "publishBook": "Harry Potter and the Philosopher's Stone",
        "date": "1997-06-26"
    },
    {
        "id": 2,
        "authorName": "George Orwell",
        "publishBook": "1984",
        "date": "1949-06-08"
    },
    {
        "id": 3,
        "authorName": "Harper Lee",
        "publishBook": "To Kill a Mockingbird",
        "date": "1960-07-11"
    },
    {
        "id": 4,
        "authorName": "Paulo Coelho",
        "publishBook": "The Alchemist",
        "date": "1988-01-01"
    },
    {
        "id": 5,
        "authorName": "Dan Brown",
        "publishBook": "The Da Vinci Code",
        "date": "2003-03-18"
    }
] */

const uri = "mongodb+srv://mongDBs:Pkx5JbdnkbESDOxG@cluster0.k95s6zq.mongodb.net/?appName=Cluster0";

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});
async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        await client.connect();
        // Send a ping to confirm a successful connection

        const postCollection = client.db("mongooseDB").collection("posts");

        await client.db("admin").command({ ping: 1 });
        console.log("Pinged your deployment. You successfully connected to MongoDB!");


        const server = http.createServer(async (req, res) => {

            const pasedURL = new URL(req.url, `http://${req.headers.host}`);

            if (pasedURL.pathname === "/posts" && req.method === "GET") {

                fs.readFile(__dirname + "/posts.json", "utf8", (error, data) => {

                    if (error) {
                        res.writeHead(500, { "Content-Type": "text/plain" });
                        return res.end("Error reading file");
                    }
                    // const posts = JSON.parse(data);
                    // const quary = pasedURL.searchParams;
                    // console.log(quary.get("id"));
                    // const postID = quary.get("id");

                    // const expectedID = posts.find(post => post.id == postID);

                    res.writeHead(200, { 'Content-Type': 'application/json' });

                    res.end(data);
                    /*  res.writeHead(200, { "Content-Type": "application/json" });
                     res.end(data); */
                });

            } else if (pasedURL.pathname === "/post" && req.method === "GET") {

                fs.readFile(__dirname + "/posts.json", "utf8", (error, data) => {

                    if (error) {
                        res.writeHead(500, { "Content-Type": "text/plain" });
                        return res.end("Error reading file");
                    }
                    const posts = JSON.parse(data);
                    const quary = pasedURL.searchParams;
                    // console.log(quary.get("id"));
                    const postID = quary.get("id");

                    const expectedID = posts.find(post => post.id == postID);

                    res.writeHead(200, { 'Content-Type': 'application/json' });

                    res.end(JSON.stringify(expectedID));
                    /*  res.writeHead(200, { "Content-Type": "application/json" });
                     res.end(data); */
                });

            } else if (pasedURL.pathname === "/create-post" && req.method === "POST") {
                let body = "";

                req.on("data", (buffer) => {
                    body += buffer.toString()
                })

                req.on("end", async () => {
                    const postData = JSON.parse(body);
                    const result = await postCollection.insertOne(postData);
                    res.writeHead(200, { 'Content-Type': 'application/json' });

                    res.end(JSON.stringify({ message: "Post Susscefully Created", data: result }));
                })

            } else if (pasedURL.pathname.startsWith("/update-post") && req.method === "PATCH") {

                const postId = pasedURL.pathname.split("/")[2];

                let body = "";

                req.on("data", (buffer) => {
                    body += buffer.toString()
                })

                req.on("end", async () => {
                    const updatedData = JSON.parse(body);
                    const result = await postCollection.updateOne({ _id: new ObjectId(postId) }, { $set: updatedData });
                    res.writeHead(200, { 'Content-Type': 'application/json' });

                    res.end(JSON.stringify({ message: "Updated Susscefully", data: result }));
                })

            } else if (pasedURL.pathname.startsWith("/delete-post") && req.method === "DELETE") {

                const postId = pasedURL.pathname.split("/")[2];
                // console.log("Deleting:", postId);
                // const deleteID = { _id: new ObjectId(postId) }

                const result = await postCollection.deleteOne({_id: new ObjectId(postId)});

                res.writeHead(200, { 'Content-Type': 'application/json' });

                res.end(JSON.stringify({ message: "Deleted Susscefully", data: result }));

            } else {
                res.writeHead(404, { "Content-Type": "text/plain" });
                res.end("Route Not Found");
            }

        });



        /*     console.log(req.url, req.method);
            // console.log(new URL(req.url, `http://${req.headers.host}`));
            const pasedURL = new URL(req.url, `http://${req.headers.host}`);
         
         
            if (pasedURL.pathname === '/home' && req.method === "GET") {
         
                const quary = pasedURL.searchParams;
                // console.log(quary.get("id"));
                const postID = quary.get("id");
         
                const expectedID = posts.find(post => post.id == postID);
         
                res.writeHead(200, { 'Content-Type': 'application/json' });
         
                res.end(JSON.stringify(expectedID));
            } else {
                res.end("Not found")
            } */

        /*     if (req.url === '/home?id=1' && req.method === "GET") {
                res.writeHead(200, { 'Content-Type': 'application/json' });
         
                res.end(JSON.stringify(posts));
            }else {
                res.end("Not found")
            } */

        server.listen(port, "127.0.0.1", () => {
            console.log(`Server is running port ${port}`)
        })


    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);


