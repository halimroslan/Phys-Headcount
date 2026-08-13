import React, { useState, useMemo } from 'react';
import { Plus, Download, Save, Trash2, Github } from 'lucide-react';
import './index.css';

const MAX_MARKS = {
  q1: 4, q2: 5, q3: 6, q4: 9, q5: 9, q6: 9, q7: 9, q8: 9,
  q9: 20, q10: 20, q11: 20,
  k3: 15, k1: 40
};

const INITIAL_DATA = [
  { id: 1, name: "AEISYAH HUMAIRA BINTI MUHAMMAD FAZIL", q1: 2, q2: 1, q3: 3, q4: 2, q5: 6, q6: 2, q7: 6, q8: 6, q9: "", q10: 6, q11: 8, k3: 13, k1: 16 },
  { id: 2, name: "AHWAZ AL-FAATEH BIN ABDULLAH ZAHIDI", q1: 2, q2: 1, q3: 3, q4: 1, q5: 3, q6: 4, q7: 1, q8: 6, q9: 6, q10: "", q11: 9, k3: 15, k1: 19 },
  { id: 3, name: "AINA BATRISYIA BINTI MOHD MURSYID", q1: 1, q2: 5, q3: 1, q4: 3, q5: 5, q6: 8, q7: 4, q8: 7, q9: 10, q10: 14, q11: 24, k3: 15, k1: 17 } // Wait, Q11 max is 20, the image says 24? The image actually said 14, 24 for JUM B&C. Let me fix the initial data based on exact values.
];

// Re-creating the exact values from the image for testing
const EXACT_DATA = [
  { id: 1, name: "AEISYAH HUMAIRA BINTI MUHAMMAD FAZIL", q1: 2, q2: 1, q3: 3, q4: 2, q5: 6, q6: 2, q7: 6, q8: 6, q9: "", q10: 6, q11: 8, k3: 13, k1: 16 },
  { id: 2, name: "AHWAZ AL-FAATEH BIN ABDULLAH ZAHIDI", q1: 2, q2: 1, q3: 3, q4: 1, q5: 3, q6: 4, q7: 1, q8: 6, q9: 6, q10: "", q11: 9, k3: 15, k1: 19 },
  { id: 3, name: "AINA BATRISYIA BINTI MOHD MURSYID", q1: 1, q2: 5, q3: 1, q4: 3, q5: 5, q6: 8, q7: 4, q8: 7, q9: 10, q10: "", q11: 14, k3: 15, k1: 17 }, // 10 + 14 = 24
  { id: 4, name: "AINI NASIRAH BINTI AHMAD HASBULLAH", q1: 4, q2: 5, q3: 5, q4: 3, q5: 8, q6: 9, q7: 3, q8: 8, q9: 16, q10: "", q11: 18, k3: 15, k1: 30 }
];

const calculateGrade = (percent) => {
  if (percent >= 90) return 'A+';
  if (percent >= 80) return 'A';
  if (percent >= 70) return 'A-';
  if (percent >= 65) return 'B+';
  if (percent >= 60) return 'B';
  if (percent >= 55) return 'C+';
  if (percent >= 50) return 'C';
  if (percent >= 45) return 'D';
  if (percent >= 40) return 'E';
  if (percent >= 0) return 'G';
  return '-';
};

const GRADE_VALUES = {
  'A+': 0, 'A': 1, 'A-': 2, 'B+': 3, 'B': 4, 'C+': 5, 'C': 6, 'D': 7, 'E': 8, 'G': 9
};

function App() {
  const [students, setStudents] = useState(EXACT_DATA);

  const handleAddStudent = () => {
    const newId = students.length > 0 ? Math.max(...students.map(s => s.id)) + 1 : 1;
    setStudents([...students, { 
      id: newId, name: "", q1: "", q2: "", q3: "", q4: "", q5: "", q6: "", q7: "", q8: "", q9: "", q10: "", q11: "", k3: "", k1: "" 
    }]);
  };

  const handleUpdateStudent = (id, field, value) => {
    setStudents(students.map(student => {
      if (student.id === id) {
        // If empty string, keep it empty. Otherwise parse as number.
        const numValue = value === "" ? "" : Number(value);
        return { ...student, [field]: numValue };
      }
      return student;
    }));
  };

  const handleRemoveStudent = (id) => {
    setStudents(students.filter(s => s.id !== id));
  };

  // Calculations
  const calculatedData = useMemo(() => {
    return students.map(student => {
      const getNum = (val) => val === "" || isNaN(val) ? 0 : Number(val);
      
      const jumA = getNum(student.q1) + getNum(student.q2) + getNum(student.q3) + getNum(student.q4) + getNum(student.q5) + getNum(student.q6) + getNum(student.q7) + getNum(student.q8);
      const jumB = getNum(student.q9) + getNum(student.q10);
      const jumC = getNum(student.q11);
      const jumBC = jumB + jumC;
      
      const jumlahKertas2 = jumA + jumBC;
      const jumlahKeseluruhan = jumlahKertas2 + getNum(student.k3) + getNum(student.k1);
      
      const pctK1 = (getNum(student.k1) / 40) * 22;
      const pctK2 = (jumlahKertas2 / 100) * 60;
      const pctK3 = (getNum(student.k3) / 15) * 18;
      
      // Calculate total percent and grade only if they have marks
      const hasMarks = Object.keys(student).some(key => key !== 'id' && key !== 'name' && student[key] !== "");
      
      const totalPct = hasMarks ? Math.round(pctK1 + pctK2 + pctK3) : 0;
      const grade = hasMarks ? calculateGrade(totalPct) : '-';
      
      return {
        ...student,
        jumA, jumBC, jumlahKertas2, jumlahKeseluruhan,
        pctK1, pctK2, pctK3, totalPct, grade, hasMarks
      };
    });
  }, [students]);

  // Summary stats
  const summary = useMemo(() => {
    const grades = { 'A+': 0, 'A': 0, 'A-': 0, 'B+': 0, 'B': 0, 'C+': 0, 'C': 0, 'D': 0, 'E': 0, 'G': 0 };
    let gpkSum = 0;
    let studentsWithGrades = 0;

    calculatedData.forEach(student => {
      if (student.hasMarks && student.grade !== '-') {
        grades[student.grade]++;
        gpkSum += GRADE_VALUES[student.grade];
        studentsWithGrades++;
      }
    });

    const gpk = studentsWithGrades > 0 ? (gpkSum / studentsWithGrades).toFixed(2) : "0.00";

    return { grades, gpk, total: studentsWithGrades };
  }, [calculatedData]);

  const exportCSV = () => {
    // Generate CSV content
    const headers = ["BIL", "NAMA", "Q1", "Q2", "Q3", "Q4", "Q5", "Q6", "Q7", "Q8", "JUM A", "Q9", "Q10", "Q11", "JUM B&C", "JUM K2", "K.AMALI", "K1", "JUMLAH", "%K1", "%K2", "%K3", "%", "GRED"];
    
    let csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n";
    
    calculatedData.forEach((row, idx) => {
      const dataRow = [
        idx + 1,
        `"${row.name}"`,
        row.q1, row.q2, row.q3, row.q4, row.q5, row.q6, row.q7, row.q8, row.jumA,
        row.q9, row.q10, row.q11, row.jumBC, row.jumlahKertas2,
        row.k3, row.k1, row.jumlahKeseluruhan,
        row.pctK1.toFixed(2), row.pctK2.toFixed(2), row.pctK3.toFixed(2),
        row.totalPct, row.grade
      ];
      csvContent += dataRow.join(",") + "\n";
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "analisis_item_fizik.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="app-container animate-fade-in">
      <header>
        <div>
          <h1>Analisis Item Fizik</h1>
          <p className="subtitle">Sistem Pengiraan Markah Peperiksaan Kertas 2 (Format SPM)</p>
        </div>
        <div className="actions">
          <button className="btn btn-secondary" onClick={exportCSV}>
            <Download size={18} /> Eksport CSV
          </button>
          <button className="btn" onClick={handleAddStudent}>
            <Plus size={18} /> Tambah Pelajar
          </button>
        </div>
      </header>

      <div className="dashboard">
        <div className="stat-card">
          <div className="stat-title">Jumlah Pelajar</div>
          <div className="stat-value">{summary.total}</div>
          <div className="stat-subtitle">Telah dinilai</div>
        </div>
        <div className="stat-card">
          <div className="stat-title">Gred Purata Kelas (GPK)</div>
          <div className="stat-value" style={{ color: summary.gpk < 4.0 ? 'var(--accent)' : 'var(--warning)' }}>
            {summary.gpk}
          </div>
          <div className="stat-subtitle">Lebih rendah lebih baik</div>
        </div>
        <div className="stat-card" style={{ gridColumn: 'span 2' }}>
          <div className="stat-title">Taburan Gred</div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
            {Object.entries(summary.grades).map(([g, count]) => (
              <div key={g} style={{ textAlign: 'center' }}>
                <div className={`grade-badge grade-${g}`} style={{ marginBottom: '0.25rem', width: 'auto', padding: '0.25rem 0.5rem' }}>{g}</div>
                <div style={{ fontWeight: '600', fontSize: '1.25rem' }}>{count}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="table-container">
        <table>
          <thead>
            <tr>
              <th rowSpan={3} className="col-bil">Bil</th>
              <th rowSpan={3} className="col-nama">NAMA PELAJAR</th>
              <th colSpan={14} className="th-group">ITEM KERTAS 2</th>
              <th rowSpan={3} className="col-input">JUM K.AMALI (15)</th>
              <th rowSpan={3} className="col-input">JUM K1 (40)</th>
              <th rowSpan={3} className="col-total" style={{ backgroundColor: 'rgba(239, 68, 68, 0.15)' }}>JUMLAH<br/>(155)</th>
              <th rowSpan={3} className="col-percent">%K1 (22)</th>
              <th rowSpan={3} className="col-percent">%K2 (60)</th>
              <th rowSpan={3} className="col-percent">%K3 (18)</th>
              <th rowSpan={3} className="col-percent-total">%</th>
              <th rowSpan={3} className="col-grade">GRED</th>
              <th rowSpan={3}></th>
            </tr>
            <tr>
              <th colSpan={9} className="th-group">BAHAGIAN A (60)</th>
              <th colSpan={2} className="th-group">BAHAGIAN B (20)</th>
              <th className="th-group">BAHAGIAN C (20)</th>
              <th rowSpan={2} className="col-calc">JUM<br/>B&C<br/>(40)</th>
              <th rowSpan={2} className="col-total th-important">JUMLAH K2<br/>(100)</th>
            </tr>
            <tr className="max-mark-row">
              <th className="col-input">1<br/>({MAX_MARKS.q1})</th>
              <th className="col-input">2<br/>({MAX_MARKS.q2})</th>
              <th className="col-input">3<br/>({MAX_MARKS.q3})</th>
              <th className="col-input">4<br/>({MAX_MARKS.q4})</th>
              <th className="col-input">5<br/>({MAX_MARKS.q5})</th>
              <th className="col-input">6<br/>({MAX_MARKS.q6})</th>
              <th className="col-input">7<br/>({MAX_MARKS.q7})</th>
              <th className="col-input">8<br/>({MAX_MARKS.q8})</th>
              <th className="col-calc">JUM A</th>
              <th className="col-input">9<br/>({MAX_MARKS.q9})</th>
              <th className="col-input">10<br/>({MAX_MARKS.q10})</th>
              <th className="col-input">11<br/>({MAX_MARKS.q11})</th>
            </tr>
          </thead>
          <tbody>
            {calculatedData.map((student, idx) => (
              <tr key={student.id}>
                <td className="col-bil">{idx + 1}</td>
                <td className="col-nama">
                  <input type="text" value={student.name} onChange={(e) => handleUpdateStudent(student.id, 'name', e.target.value)} placeholder="Nama Pelajar" />
                </td>
                
                {/* A Section */}
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q1} value={student.q1} onChange={(e) => handleUpdateStudent(student.id, 'q1', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q2} value={student.q2} onChange={(e) => handleUpdateStudent(student.id, 'q2', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q3} value={student.q3} onChange={(e) => handleUpdateStudent(student.id, 'q3', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q4} value={student.q4} onChange={(e) => handleUpdateStudent(student.id, 'q4', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q5} value={student.q5} onChange={(e) => handleUpdateStudent(student.id, 'q5', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q6} value={student.q6} onChange={(e) => handleUpdateStudent(student.id, 'q6', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q7} value={student.q7} onChange={(e) => handleUpdateStudent(student.id, 'q7', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q8} value={student.q8} onChange={(e) => handleUpdateStudent(student.id, 'q8', e.target.value)} /></td>
                
                <td className="col-calc">{student.jumA}</td>
                
                {/* B & C Section */}
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q9} value={student.q9} onChange={(e) => handleUpdateStudent(student.id, 'q9', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q10} value={student.q10} onChange={(e) => handleUpdateStudent(student.id, 'q10', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.q11} value={student.q11} onChange={(e) => handleUpdateStudent(student.id, 'q11', e.target.value)} /></td>
                
                <td className="col-calc">{student.jumBC}</td>
                <td className="col-total th-important" style={{ color: 'white' }}>{student.jumlahKertas2}</td>
                
                {/* Other Papers */}
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.k3} value={student.k3} onChange={(e) => handleUpdateStudent(student.id, 'k3', e.target.value)} /></td>
                <td className="col-input"><input type="number" min="0" max={MAX_MARKS.k1} value={student.k1} onChange={(e) => handleUpdateStudent(student.id, 'k1', e.target.value)} /></td>
                
                <td className="col-total" style={{ color: 'white' }}>{student.jumlahKeseluruhan}</td>
                
                {/* Percentages */}
                <td className="col-percent">{student.hasMarks ? student.pctK1.toFixed(2) : '-'}</td>
                <td className="col-percent">{student.hasMarks ? student.pctK2.toFixed(2) : '-'}</td>
                <td className="col-percent">{student.hasMarks ? student.pctK3.toFixed(2) : '-'}</td>
                
                <td className="col-percent-total">{student.hasMarks ? student.totalPct : '-'}</td>
                
                <td className="col-grade">
                  <span className={`grade-badge grade-${student.grade}`}>{student.grade}</span>
                </td>
                <td>
                  <button className="btn-danger" onClick={() => handleRemoveStudent(student.id)} title="Padam">
                    <Trash2 size={16} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
