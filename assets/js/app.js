const cl = console.log;

const studentForm = document.getElementById('studentForm');
const fullname = document.getElementById('fullname');
const contcat = document.getElementById('contcat');
const email = document.getElementById('email');

const AddstudentBtn = document.getElementById('AddstudentBtn');
const UpdatestudentBtn = document.getElementById('UpdatestudentBtn');
const studentContainer = document.getElementById('studentContainer');
const spinner = document.getElementById('spinner');

const BASE_URL ='https://fir-generic-posts-default-rtdb.asia-southeast1.firebasedatabase.app'
const STUDENT_URL=`${BASE_URL}/students.json`

const snackBar = (msg,icon)=>{
    Swal.fire({
        title:msg,
        icon:icon,
        timer:3000
    })
}


const objToArr = (obj) =>{
    let studentArr=[];

    for(const key in obj){
        obj[key].id=key
        studentArr.push(obj[key])
    }
    return studentArr
}

const templating = arr =>{
    result='';

    arr.forEach(ele => {
          result += `<tr class="align-items-center" id="${ele.id}">
                        
                        <td>${ele.fullname}</td>
                        <td>${ele.email}</td>
                        <td> <i  onclick="onEdit(this)" class="fa-solid fa-pen-to-square fa-2x text-success" role="button"></i></td>
                        <td><i onclick="onRemove(this)" class="fa-solid fa-trash  fa-2x text-danger" role="button"></i></td>
                    </tr>
                     
          
          
          
          `
    });
    studentContainer.innerHTML=result;
}


const makeApiCall = (methodName,apiUrl,msgBody)=>{
    msgBody = msgBody ? JSON.stringify(msgBody) : null

    const CONFIG_OBJ={
        method:methodName,
        body:msgBody,
        headers:{
            "Content-type":'apllication/json',
            Auth:'JWT token form LOCALSTORAGE !!!'
        }
    }
    
    spinner.classList.remove('d-none')
    return fetch(apiUrl,CONFIG_OBJ)
      .then(res=>{
        cl(res)
        if(!res.ok){
            throw new Error('Network Error !!!')
        }
        return res.json()
        snackBar('fetched Successfully !!!','succes')
        
      })
      .catch(err=>{
        snackBar(err,'error')
      })
      .finally(()=>{
        spinner.classList.add('d-none')
      })
}

makeApiCall('GET',STUDENT_URL,null)
 .then(data=>{
    let studentArr=objToArr(data)
    templating(studentArr)
 })

const onStudent = (eve) =>{
    eve.preventDefault()

    let obj={
        fullname:fullname.value,
        email:email.value
    }
    cl(obj)
    studentForm.reset()


    spinner.classList.remove('d-none')
    makeApiCall('POST',STUDENT_URL,obj)
      .then(res=>{
        let data = {...obj, id:res.name}

        cl(res)
        let tr = document.createElement('tr')
        tr.className='align-items-center'
        tr.id=res.id
        tr.innerHTML=`
        
                        <td>${data.fullname}</td>
                        <td>${data.email}</td>
                        <td> <i onclick="onEdit(this)" class="fa-solid fa-pen-to-square fa-2x text-success" role="button"></i></td>
                        <td><i onclick="onRemove(this)"  class="fa-solid fa-trash  fa-2x text-danger" role="button"></i></td>
        
        `
        studentContainer.prepend(tr)
      })
      spinner.classList.add('d-none')
      snackBar('Table create succesfully','success')
}

const onEdit = ele =>{
  let  EDIT_ID=ele.closest('tr').id
     localStorage.setItem('EDIT_ID',EDIT_ID)
  let  EDIT_URL=`${BASE_URL}/students/${EDIT_ID}.json`
    
   spinner.classList.remove('d-none')
    makeApiCall('GET',EDIT_URL,null)
    .then(res=>{
        fullname.value=res.fullname,
        email.value=res.email

        AddstudentBtn.classList.add('d-none')
        UpdatestudentBtn.classList.remove('d-none')
         spinner.classList.add('d-none')
    })
}

const onUpdate = () =>{
  let UPDATE_ID=localStorage.getItem('EDIT_ID')
  let UPDATE_URL=`${BASE_URL}/students/${UPDATE_ID}.json`


  let UPDATE_OBJ={
     fullname:fullname.value,
        email:email.value
  }

   spinner.classList.remove('d-none')
  makeApiCall('PATCH',UPDATE_URL,UPDATE_OBJ)
    .then(res=>{
        let tr = document.getElementById(UPDATE_ID)
       let tds = tr.querySelectorAll('td')
        tds[0].innerHTML = UPDATE_OBJ.fullname
        tds[1].innerHTML = UPDATE_OBJ.email

        AddstudentBtn.classList.remove('d-none')
        UpdatestudentBtn.classList.add('d-none')
        spinner.classList.add('d-none')
        snackBar('Updated successfully','success')
    })
}

const onRemove = ele =>{
    Swal.fire({
  title: "Are you sure?",
  text: "You won't be able to revert this!",
  icon: "warning",
  showCancelButton: true,
  confirmButtonColor: "#3085d6",
  cancelButtonColor: "#d33",
  confirmButtonText: "Yes, delete it!"
}).then((result) => {
  if (result.isConfirmed) {
    let REMOVE_ID=ele.closest('tr').id
    let REMOVE_URL=`${BASE_URL}/students/${REMOVE_ID}.json`

    makeApiCall('DELETE',REMOVE_URL,null)
    .then(res=>{
        ele.closest('tr').remove()
    })
  }
});

}



studentForm.addEventListener('submit', onStudent)
UpdatestudentBtn.addEventListener('click', onUpdate)


