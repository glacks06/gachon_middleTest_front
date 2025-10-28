// 1. 필요한 모듈(React, 훅, axios) 가져오기
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; // 2단계에서 만들 CSS 파일을 가져옵니다.

function App() {
  // 2. 상태(State) 관리
  // [상태 1] students: 수강생 목록을 저장할 배열
  const [students, setStudents] = useState([]);
  
  // [상태 2] newStudent: '등록' 폼에 입력된 데이터를 관리
  const [newStudent, setNewStudent] = useState({
    name: '',
    age: '',
    major: '',
  });

  // -----------------------------------------------
  // [조회] GET /api/students
  // -----------------------------------------------
  // 3. (핵심) useEffect: 컴포넌트가 처음 렌더링될 때(페이지에 처음 접속했을 때)
  //    백엔드 서버에서 수강생 목록을 '한 번만' 가져옵니다.
  useEffect(() => {
    fetchStudents();
  }, []); // [] (빈 배열) : "페이지가 처음 로드될 때 '한 번만' 실행해" 라는 의미

  // [조회] 기능 함수
  const fetchStudents = async () => {
    try {
      // 4. axios를 사용해 백엔드(localhost:4000)에 GET 요청
      const response = await axios.get('http://localhost:4000/api/students');
      
      // 5. 서버에서 받아온 데이터를 students 상태(State)에 저장
      //    -> 이 State가 변경되면, React가 화면을 자동으로 다시 그립니다.
      setStudents(response.data);
    } catch (error) {
      console.error('데이터 조회 중 오류 발생:', error);
    }
  };

  // -----------------------------------------------
  // [등록] POST /api/students
  // -----------------------------------------------
  // 6. '등록' 폼 입력값을 newStudent 상태에 실시간으로 반영
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewStudent({
      ...newStudent,
      [name]: value,
    });
  };

  // 7. '등록' 버튼 클릭 시 실행될 함수 (폼 제출)
  const handleSubmit = async (e) => {
    e.preventDefault(); // 폼 제출 시 페이지가 새로고침되는 것을 방지

    try {
      // 8. axios를 사용해 백엔드에 POST 요청 (입력된 폼 데이터 전송)
      const response = await axios.post('http://localhost:4000/api/students', newStudent);
      
      // 9. (성공 시)
      // 서버가 "등록 성공" 응답으로 '새로 등록된 학생 정보(response.data)'를 보내줍니다.
      // 이 정보를 기존 students 배열 상태에 '추가'합니다.
      // -> React가 화면을 '새로고침 없이' 다시 그립니다.
      setStudents([...students, response.data]);

      // 10. 폼 입력칸 비우기
      setNewStudent({ name: '', age: '', major: '' });
    } catch (error) {
      console.error('데이터 등록 중 오류 발생:', error);
    }
  };

  // -----------------------------------------------
  // [삭제] DELETE /api/students/:id
  // -----------------------------------------------
  // 11. '삭제' 버튼 클릭 시 실행될 함수
  const handleDelete = async (id) => {
    try {
      // 12. axios를 사용해 백엔드에 DELETE 요청 (삭제할 id 전송)
      await axios.delete(`http://localhost:4000/api/students/${id}`);

      // 13. (성공 시)
      // (중요!) '방법 2: 로컬 상태 즉시 수정' (우리가 논의했던 내용)
      // 전체 목록을 다시 불러오는 대신(비효율적),
      // 현재 students 상태(State)에서 id가 일치하는 항목만 '제외'시킵니다.
      // -> React가 '새로고침 없이' 즉시 화면에서 해당 항목을 제거합니다.
      setStudents(students.filter((student) => student.id !== id));
    } catch (error) {
      console.error('데이터 삭제 중 오류 발생:', error);
    }
  };

  // -----------------------------------------------
  // 14. 화면에 그릴 HTML (JSX)
  // -----------------------------------------------
  return (
    <div className="App">
      <header className="App-header">
        <h1>수강생 관리 시스템</h1>
      </header>
      
      {/* --- 등록 폼 --- */}
      <div className="form-container">
        <h2>새 수강생 등록</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="이름 (필수)"
            value={newStudent.name}
            onChange={handleInputChange}
            required
          />
          <input
            type="number"
            name="age"
            placeholder="나이"
            value={newStudent.age}
            onChange={handleInputChange}
          />
          <input
            type="text"
            name="major"
            placeholder="학과"
            value={newStudent.major}
            onChange={handleInputChange}
          />
          <button type="submit">등록</button>
        </form>
      </div>

      {/* --- 수강생 목록 --- */}
      <div className="list-container">
        <h2>수강생 목록</h2>
        <div className="student-list">
          {/* students 상태(State) 배열을 'map' 함수로 순회하며
            각 학생 항목(student-item)을 화면에 그립니다.
          */}
          {students.map((student) => (
            <div key={student.id} className="student-item">
              <span>
                <strong>{student.name}</strong> ({student.major || '학과 미정'}, {student.age || '나이 미정'}세)
              </span>
              <button 
                className="delete-button"
                onClick={() => handleDelete(student.id)} // 해당 id로 삭제 함수 호출
              >
                삭제
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default App;