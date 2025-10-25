const net = require("net");
const PORT = 6379
const server = net.createServer();
let set_db = new Map()
const set_value = (input) => {
    const key = input[1]
    const value = input[2]
    let ttl = -1
    if (input.length > 3){
        ttl = parseInt(input[4]) + Date.now()
    }
    set_db.set(key, [value, ttl])
}
const get_value = (key) => {
    const value_pair = set_db.get(key)
    if (!value_pair) { //if key does not exist
        return value_pair
    }
    const value = value_pair[0]
    const ttl = value_pair[1]
    if (ttl > 0 && ttl < Date.now()){   //key exist but expired
        set_db.delete(key)
        return undefined  
    }
    return value   // key exist and not expired
}
const parseInput = (input) => {
    const trimmedInput = input.substring(4, input.length - 2)
    let inputArray = trimmedInput.split("\r\n").filter((_, idx) => idx&1)
    return inputArray
}
const generateResponse = (input) => {
    let command = input[0].toLowerCase()
    let response;
    switch (command){
        case 'ping':
            response = `+PONG\r\n`
            break
        case 'echo':
            response = `$${input[1].length}\r\n${input[1]}\r\n`
            break
        case 'set':
            set_value(input)
            response = `+OK\r\n`
            break
        case 'get':
            let value = get_value(input[1])
            response = value ? `$${value.length}\r\n${value}\r\n` : `$-1\r\n`
            break
        default:
            response = `+OK\r\n`
    }
    return response
}
server.on('connection', (conn) => {
    conn.on("data", (data) => {
        console.log(data.toString().split('\r\n'))
        const inputArray = parseInput(data.toString())
        const response = generateResponse(inputArray)
        conn.write(response)
    })
})
server.listen(PORT, () => {
    console.log(`Redis server started at port ${PORT}`)
});