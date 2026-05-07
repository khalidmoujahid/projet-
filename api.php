<?php

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

$dataFile = 'data/students.json';

if (!file_exists('data')) {
    mkdir('data', 0777, true);
}

if (!file_exists($dataFile)) {
    file_put_contents($dataFile, json_encode([]));
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'OPTIONS') {
    exit(0);
}

$input = json_decode(file_get_contents('php://input'), true);
$students = json_decode(file_get_contents($dataFile), true);

$path = trim(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH), '/');
$segments = explode('/', $path);

$endpoint = $segments[0] ?? '';

switch ($endpoint) {
    case 'students':
        handleStudents($method, $students, $input, $segments);
        break;
    case 'login':
        handleLogin($method, $students, $input);
        break;
    default:
        http_response_code(404);
        echo json_encode(['error' => 'Endpoint not found']);
        break;
}

function handleStudents($method, &$students, $input, $segments) {
    $id = $segments[1] ?? null;
    
    switch ($method) {
        case 'GET':
            if ($id) {
                $student = array_filter($students, function($s) use ($id) {
                    return $s['id'] == $id;
                });
                $student = reset($student);
                
                if ($student) {
                    echo json_encode($student);
                } else {
                    http_response_code(404);
                    echo json_encode(['error' => 'Student not found']);
                }
            } else {
                $filtered = $students;
                
                if (isset($_GET['filiere']) && $_GET['filiere']) {
                    $filtered = array_filter($filtered, function($s) {
                        return $s['filiere'] == $_GET['filiere'];
                    });
                }
                
                if (isset($_GET['niveau']) && $_GET['niveau']) {
                    $filtered = array_filter($filtered, function($s) {
                        return $s['niveau'] == $_GET['niveau'];
                    });
                }
                
                if (isset($_GET['status']) && $_GET['status']) {
                    $filtered = array_filter($filtered, function($s) {
                        return $s['verificationStatus'] == $_GET['status'];
                    });
                }
                
                echo json_encode(array_values($filtered));
            }
            break;
            
        case 'POST':
            if (!$input) {
                http_response_code(400);
                echo json_encode(['error' => 'No data provided']);
                break;
            }
            
            $studentId = 'ETU' . str_pad(count($students) + 1, 5, '0', STR_PAD_LEFT);
            $input['id'] = $studentId;
            $input['dateInscription'] = date('d/m/Y');
            $input['verificationStatus'] = 'pending';
            
            $students[] = $input;
            saveData($students);
            
            http_response_code(201);
            echo json_encode(['id' => $studentId, 'message' => 'Student created']);
            break;
            
        case 'PUT':
            if (!$id || !$input) {
                http_response_code(400);
                echo json_encode(['error' => 'Invalid request']);
                break;
            }
            
            $found = false;
            foreach ($students as &$student) {
                if ($student['id'] == $id) {
                    $student = array_merge($student, $input);
                    $found = true;
                    break;
                }
            }
            
            if ($found) {
                saveData($students);
                echo json_encode(['message' => 'Student updated']);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Student not found']);
            }
            break;
            
        case 'DELETE':
            if (!$id) {
                http_response_code(400);
                echo json_encode(['error' => 'Student ID required']);
                break;
            }
            
            $initialCount = count($students);
            $students = array_filter($students, function($s) use ($id) {
                return $s['id'] != $id;
            });
            
            if (count($students) < $initialCount) {
                saveData($students);
                echo json_encode(['message' => 'Student deleted']);
            } else {
                http_response_code(404);
                echo json_encode(['error' => 'Student not found']);
            }
            break;
            
        default:
            http_response_code(405);
            echo json_encode(['error' => 'Method not allowed']);
            break;
    }
}

function handleLogin($method, $students, $input) {
    if ($method != 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        return;
    }
    
    if (!$input || !isset($input['loginId']) || !isset($input['password']) || !isset($input['isAdmin'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Missing credentials']);
        return;
    }
    
    $loginId = $input['loginId'];
    $password = $input['password'];
    $isAdmin = $input['isAdmin'];
    
    if ($isAdmin) {
        if ($loginId === 'admin' && $password === 'admin123') {
            echo json_encode([
                'success' => true,
                'user' => [
                    'nom' => 'Administrateur',
                    'prenom' => 'System',
                    'id' => 'ADMIN001',
                    'email' => 'admin@universite.edu',
                    'isAdmin' => true
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid admin credentials']);
        }
    } else {
        $student = array_filter($students, function($s) use ($loginId, $password) {
            return $s['id'] == $loginId && $s['password'] == $password;
        });
        $student = reset($student);
        
        if ($student) {
            unset($student['password']);
            if (isset($student['documents'])) {
                unset($student['documents']);
            }
            
            echo json_encode([
                'success' => true,
                'user' => $student
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Invalid student credentials']);
        }
    }
}

function saveData($data) {
    global $dataFile;
    file_put_contents($dataFile, json_encode($data, JSON_PRETTY_PRINT));
}
?>