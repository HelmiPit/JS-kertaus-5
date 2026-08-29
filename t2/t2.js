async function createUser() {
  const response = await fetch('https://reqres.in/api/users', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: 'Helmi',
      job: 'Student'
    })
  });

  const data = await response.json();

  console.log(data);
}

createUser();
