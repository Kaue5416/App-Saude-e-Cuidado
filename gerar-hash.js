const bcrypt = require('bcryptjs');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

rl.question('Digite sua nova senha: ', async (senha) => {
  const hash = await bcrypt.hash(senha, 10);

  console.log('\nHash gerado:');
  console.log(hash);

  rl.close();
});