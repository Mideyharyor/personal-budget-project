import express from "express";
import bodyParser from "body-parser";

const app = express();

app.use(bodyParser.urlencoded({extended: true}));


const expenditure = [
    {name: "Groceries", balance: 0, percent: 18},
    {name: "Gas", balance: 0, percent: 10},
    {name: "Health", balance: 0, percent: 8},
    {name: "Clothing", balance: 0, percent: 4},
    {name: "Children's Item", balance: 0, percent: 12},
    {name: "Taxes", balance: 0, percent: 20},
    {name: "Insurance", balance: 0, percent: 8},
    {name: "Savings", balance: 0, percent: 20}
]
app.get('/envelopes', (req, res) => {
    res.status(200).json(expenditure)
})

app.post('/addmoney', (req, res) => {
  const { amount } = req.body;
  const newAmount = Number(amount);

  expenditure.forEach(env => {
    let allocation = (env.percent / 100) * newAmount;
    env.balance += allocation
  })
  
  res.status(200).json({message: "Money distributed", expenditure});
})

app.post('/spend/:name', (req, res) => {
    let expName = req.params.name;
    expName = expName.charAt(0).toUpperCase() + expName.slice(1);
    const expense = Number(req.body.expense);

    //Check if the name is present
    let namePresent = expenditure.find(env => env.name === expName);
    if(!namePresent){
        res.sendStatus(404);
    }else{
        //Check if balance is greater than expense
        if(namePresent.balance > expense){
            namePresent.balance -= expense;
            res.status(200).json({info: "Transaction successful",
                message: "Remaining balance",
                namePresent
            })
        }else{
            res.status(400).send({error: "Insufficient funds!!"})
        }
    }
})

app.post('/transfer', (req, res) => {
    let source = req.body.source;
    let destination = req.body.destination;
    const amount = Number(req.body.amount);
    source = source.charAt(0).toUpperCase() + source.slice(1);
    destination = destination.charAt(0).toUpperCase() + destination.slice(1);

    let checkSource = expenditure.find(env => env.name === source);
    let checkDestination = expenditure.find(env => env.name === destination);
    
    if (!checkSource || !checkDestination){
        res.sendStatus(404);
    }else{
        if(checkSource.balance > amount){
            checkDestination.balance += amount;
            checkSource.balance -= amount;
            
            res.status(200).json({info: "Transaction done",
                message: "You transferred $" + amount + " from " + checkSource.name + " account to " + checkDestination.name + " account.", 
                checkDestination
            })
        }else{
          res.status(400).send({error: "Insufficient funds!!"})  
        }
    }

})

app.put('/reset', (req, res) => {
    let wasReset = false;
    expenditure.forEach(env => {
        if(env.balance !== 0){
            env.balance = 0
            wasReset = true
        }else{
            res.sendStatus(400);
        }
    })

    if (wasReset){
        res.status(200).json({message: "Successfully reset", expenditure})
    }
})
export default app;