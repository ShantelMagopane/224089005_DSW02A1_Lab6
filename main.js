const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = 3000;

app.use(express.urlencoded({ extended: true }));


// Validating name, just in case the user doesn't put anything on the field.
function validate_Name(name) {
    if (!name || name.trim() === "") return false;
    return !/^\d+$/.test(name);
}

// Validating the user's password
function validate_Password(pw) {
    if (!pw || pw.length < 10) return false;
    const hasLetter = /[a-zA-Z]/.test(pw);
    const hasNumber = /[0-9]/.test(pw);
    return hasLetter && hasNumber;
}

//Validaing the user's ID
function validate_ID(id) {
    if (/\./.test(id)) return false;

    const stripped = id.replace(/-/g, "");
    const correctLength = /^\d{12}$/.test(stripped);
    const noWeirdChars = /^[\d-]+$/.test(id);

    return correctLength && noWeirdChars;
}

//this get route sends information from the server to the brower to display it.
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "./protectaccess.html"));
});

// this post route sends information to the server for processing
app.post("/protectaccess", (req, res) => {

    const name = req.body.name || "";
    const pw = req.body.pw || "";
    const IDnumber = req.body.IDnumber || "";

    const isValid = validate_Name(name) && validate_Password(pw) && validate_ID(IDnumber);

    const maskedPw = pw.replace(/./g, "*");
    const cleanID = IDnumber.replace(/[-\.]/g, "");


    // this part checks if the user's information is valid, if it is, it displays successfull in green and if not 
    // it displays the access denied message in red
    let heading;

    if (isValid) {
        heading = `<h1 style="color: green;">Successful.</h1>`;
    } else {
        heading = `<h1 style="color: red;">Access Denied! Invalid data.</h1>`;
    }
    const details = `<p>${name}, ${maskedPw}, ${cleanID}</p>`;

    const logEntry = `${isValid ? "SUCCESS" : "DENIED"} | ${name}, ${maskedPw}, ${cleanID}\n`;
    const logPath = path.join(__dirname, "accessresults.txt");    


    // this part ads the user's information to the accessresults.txt file.
    fs.appendFile(logPath, logEntry, () => {

        fs.readFile(logPath, "utf8", (err, logContent) => {


            // this creates an html page or document
            const page = `
<!DOCTYPE html>
<html lang="en">
<head>
    <title>Access Result</title>
</head>
<body>

    ${heading}
    ${details}

    <hr />

    <h3>Log (accessresults.txt):</h3>
    <pre>${logContent || ""}</pre>

</body>
</html>`;

            res.send(page);
        });
    });
});


app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});