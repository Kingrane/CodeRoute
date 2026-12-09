(function(){let e=null,t=!1;self.addEventListener(`message`,async n=>{let r=n.data;if(r.type===`init`)try{let{loadPyodide:n}=await import(
/* @vite-ignore */
`${r.cdn}pyodide.mjs`);e=await n({indexURL:r.cdn}),t=!1,self.postMessage({type:`ready`})}catch(e){self.postMessage({type:`ready-error`,message:String(e?.message??e)})}else if(r.type===`run`){let t=[];e.setStdout({batched:e=>t.push(e)}),e.setStderr({batched:e=>t.push(e)});let n=null;try{await e.runPythonAsync(`exec(${JSON.stringify(r.code)}, {})`)}catch(e){n=e.message}self.postMessage({type:`result`,id:r.id,output:t.join(`
`),error:n})}else if(r.type===`check`){let n=null;try{t||=(await e.runPythonAsync(`
import ast, contextlib, copy, io, json

def _is_literal(node):
    try:
        ast.literal_eval(node)
        return True
    except Exception:
        return False

def _starter_vars(starter):
    result = {}
    tree = ast.parse(starter or "")
    for node in tree.body:
        if isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name):
            if _is_literal(node.value):
                result[node.targets[0].id] = ast.literal_eval(node.value)
    return result

def _used_names(tree):
    names = set()
    for node in ast.walk(tree):
        # Голое упоминание имени как отдельной строки (например "city") не считается
        if isinstance(node, ast.Expr) and isinstance(node.value, ast.Name):
            continue
        for child in ast.iter_child_nodes(node):
            if isinstance(child, ast.Name) and isinstance(child.ctx, ast.Load):
                names.add(child.id)
        if isinstance(node, ast.AugAssign) and isinstance(node.target, ast.Name):
            names.add(node.target.id)
    return names

def _alt_values(val):
    if isinstance(val, str):
        if val.lstrip("-").isdigit():
            n = int(val)
            return [str(n + 17), str(n - 17)]
        return [val + "_x"]
    if isinstance(val, int) and not isinstance(val, bool):
        return [val + 17, -abs(val) - 5]
    if isinstance(val, list):
        return [[11, 99, 1, 50]]
    return []

def _run_variant(tree, var_name, alt_val):
    variant = copy.deepcopy(tree)
    alt_expr = ast.parse(repr(alt_val), mode="eval").body
    replaced = False
    for stmt in variant.body:
        if (
            isinstance(stmt, ast.Assign)
            and len(stmt.targets) == 1
            and isinstance(stmt.targets[0], ast.Name)
            and stmt.targets[0].id == var_name
            and _is_literal(stmt.value)
        ):
            stmt.value = copy.deepcopy(alt_expr)
            replaced = True
    if not replaced:
        assign = ast.parse(f"{var_name} = {repr(alt_val)}").body[0]
        variant.body.insert(0, assign)
    ast.fix_missing_locations(variant)
    out = io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(io.StringIO()):
        exec(compile(variant, "<check>", "exec"), {})
    return out.getvalue()

def _check_submission(payload_json):
    data = json.loads(payload_json)
    code = data["code"]
    starter = data.get("starter") or ""
    lesson_id = data.get("lessonId") or ""
    task_id = data.get("taskId") or ""
    base_output = (data.get("output") or "").replace("\\r\\n", "\\n").rstrip()

    try:
        tree = ast.parse(code)
    except SyntaxError:
        return None

    svars = _starter_vars(starter)
    used = _used_names(tree)

    # В l04-t18 (total = 0) это стартовый счётчик, имя может быть любым
    required = [] if task_id == "l04-t18" else list(svars.keys())
    for name in required:
        if name not in used:
            return f"Используй переменную {name} из заготовки, а не готовый ответ."

    has_if = any(isinstance(n, ast.If) for n in ast.walk(tree))
    has_for = any(isinstance(n, ast.For) for n in ast.walk(tree))
    if lesson_id == "lesson-03" and not has_if:
        return "В этом задании нужно проверить условие через if."
    if (lesson_id == "lesson-04" or task_id == "l05-t20") and not has_for:
        return "В этом задании нужен цикл for."

    # В l04-t18 входных данных нет, а в l05-t18 ответ всегда 7 независимо от списка
    if task_id == "l04-t18":
        return None
    if task_id == "l05-t18":
        has_append = any(isinstance(n, ast.Attribute) and n.attr == "append" for n in ast.walk(tree))
        has_subscript = any(isinstance(n, ast.Subscript) for n in ast.walk(tree))
        if not has_append or not has_subscript:
            return "Добавь 7 через append() и выведи элемент списка по индексу."
        return None

    for name, orig in svars.items():
        alts = _alt_values(orig)
        if not alts:
            continue
        changed = False
        for alt in alts:
            try:
                alt_out = _run_variant(tree, name, alt).replace("\\r\\n", "\\n").rstrip()
                if alt_out != base_output:
                    changed = True
                    break
            except Exception:
                continue
        if not changed:
            return "Программа должна опираться на данные из заготовки, а не печатать готовый ответ."

    return None
`),!0);let i=JSON.stringify({code:r.code,starter:r.starter,lessonId:r.lessonId,taskId:r.taskId,output:r.output});e.globals.set(`__check_payload`,i),n=await e.runPythonAsync(`_check_submission(__check_payload)`)}catch{n=null}self.postMessage({type:`result`,id:r.id,output:``,error:n||null})}})})();