import express from "express"
// it is bydefault node js module that help us to run multiple node js server /process on same port that eventually use different cores of cpu 
import cluster from "cluster"
import os from "os"


// below is for finding number of cores of cpu
const totalCPUs=os.cpus().length;
console.log("number of cores of cpu "+totalCPUs);
const PORT=3000;

// here isPrimary true only for server that is running by user and for another server it is false
if(cluster.isPrimary){
    console.log(`Primary server is running on ${process.pid} process`)


//Fork workers :--> it will fork multiple process from the start but for every other process isPrimary will be false and run else part..
for (let i=0;i<totalCPUs;i++){
    cluster.fork(); // start another child process for same code only isPrimary will be false 
}
cluster.on("exit",(worker,code,signal)=>{
    console.log(`worker ${worker.process.pid} died`)
    console.log("let's fork a new worker")
    cluster.fork();
})
}
else{
const app = express();
  console.log(`Worker ${process.pid} started`);

  app.get("/", (req, res) => {
    res.send("Hello World!");
  });

  app.get("/api/:n", function (req, res) {
    let n = parseInt(req.params.n);
    let count = 0;

    if (n > 5000000000) n = 5000000000;

    for (let i = 0; i <= n; i++) {
      count += i;
    }

    res.send(`Final count is ${count} ${process.pid}`);
  });

  app.listen(PORT, () => {
    console.log(`App listening on port ${PORT}`);
  });
}


// for understanding purpose ----> 
// If you refresh multiple times, you should see different PIDs in the response — but on Windows, Node’s cluster doesn’t use round-robin load balancing by default. Instead, the primary process hands connections to the same worker until it dies or restarts.



