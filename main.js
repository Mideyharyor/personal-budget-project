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

app.get('/envelopes/:name', (req, res) => {
    let name = req.params.name;
    name = name.charAt(0).toUpperCase() + name.slice(1);
    const envNeeded = expenditure.find(env => env.name === name);

    if (envNeeded){
        return res.status(200).send({success: true,
            message: `Envelope ${envNeeded.name} retrieved successfully`,
            envNeeded});
    }else{
        return res.status(404).send({success: false,
            error: `Envelope ${envNeeded.name} not found!!! Please check the name and try again.`})
    }
})

app.post('/addmoney', (req, res) => {
  const { amount } = req.body;
  const newAmount = Number(amount);

  expenditure.forEach(env => {
    let allocation = (env.percent / 100) * newAmount;
    env.balance += allocation
  })
  
  return res.status(200).json({message: "Money distributed", expenditure});
})

app.post('/spend/:name', (req, res) => {
    let expName = req.params.name;
    expName = expName.charAt(0).toUpperCase() + expName.slice(1);
    const expense = Number(req.body.expense);

    //Check if the name is present and if expense is a valid Number
    let namePresent = expenditure.find(env => env.name === expName);
    if(!namePresent){
        return res.status(404).json({
            error: `Envelope ${expName} not found!`
        });
    }
    //Check if number is valid and a positiver integer
    if (isNaN(expense) || expense <= 0){
        return res.status(400).json({
            error: true,
            message: `Invalid expense amount. Expense must be a positive amount.`
        })
    }
        //Check if balance is greater than expense
        if(namePresent.balance >= expense){
            namePresent.balance -= expense;
            return res.status(200).json({
                info: "Transaction successful",
                message: "Remaining balance",
                namePresent
            })
        }else{
            return res.status(400).send({error: "Insufficient funds!!"})
        }
    })

app.post('/transfer', (req, res) => {
   const { source, destination, amount } = req.body;

    const sourceName = source.charAt(0).toUpperCase() + source.slice(1);
    const destinationName = destination.charAt(0).toUpperCase() + destination.slice(1);
    const transferAmount = Number(amount);

    //Check if sourceName, destinationName and transfer Amount is positive.
    if(!sourceName || !destinationName || isNaN(transferAmount) || transferAmount <= 0){
        return res.status(400).json({
            error: true,
            message: "Invalid input!! Ensure source, destination, a positive transferAmount are provided"
         })
    } 
    //Check if the desired envelopes exists
    const checkSource = expenditure.find(env => env.name === sourceName);
    const checkDestination = expenditure.find(env => env.name === destinationName);
    
    if (!checkSource || !checkDestination){
        res.status(404).json({
            error: true,
            message: 'Source or destination not found, please check and try again!'
        });
    }else{
        if(checkSource.balance >= transferAmount){
            checkDestination.balance += transferAmount;
            checkSource.balance -= transferAmount;
            
            res.status(200).json({info: "Transaction done",
                message: `You transferred $${transferAmount} from ${checkSource.name} account to ${checkDestination.name} account.`, 
                checkDestination
            })
        }else{
          res.status(400).send({error: "Insufficient funds!!"})  
        }
    }

})

app.put('/reset', (req, res) => {
    //Tracks if anything was already reset
    let wasReset = false;
    //Check if the balances are already reset
    expenditure.forEach(env => {
        if(env.balance !== 0){
            env.balance = 0
            wasReset = true
        }
    })

    if (wasReset){
        return res.status(200).json({message: "Successfully reset", 
            expenditure});
    }else{
        return res.status(400).json({message: "All balances are already to 0. Nothing to reset!"})
    }
})

export default app;