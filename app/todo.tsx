import { View, ScrollView, Text } from "react-native";
import { Appbar, TextInput, Surface, Checkbox, List, Button, Modal, Portal } from "react-native-paper";
import { useEffect, useState } from "react";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";



type Todo = {
    id: string;
    title: string;
    completed: boolean;
};

export default function TodoPage() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(true);

    const [visible, setVisible] = useState(false);
    const [editText, setEditText] = useState("");
    const [editId, setEditId] = useState<string | null>(null);

    async function LoadTodo() {
        const storedTodos = await AsyncStorage.getItem("todos");
        if (storedTodos) {
            setTodos(JSON.parse(storedTodos));
        }
        setLoading(false)
    }

    useEffect(() => {
        LoadTodo();
    }, []);

    async function addTodo() {
        const newTodo: Todo = {
            id: Math.random().toString(),
            title: input,
            completed: false,
        };

        // todo baru , todo yang sebelumnya  
        const updateedTodos = [newTodo, ...todos];
        setTodos(updateedTodos);
        setInput("");

        await AsyncStorage.setItem("todos", JSON.stringify(updateedTodos));
    }

    async function deleteTodo(id: string) {
        const updateedTodos = todos.filter((todo) => todo.id !== id);
        setTodos(updateedTodos);
        await AsyncStorage.setItem("todos", JSON.stringify(updateedTodos));
    }

    async function toggleTodo(id: string) {
        const updateedTodos = todos.map( (todo) =>
        todo.id === id ? {...todo, completed: !todo.completed } : todo,
    );
    
    setTodos(updateedTodos);
    await AsyncStorage.setItem("todos", JSON.stringify(updateedTodos));
}

        function openEdit(todo: Todo) {
        setEditId(todo.id);
        setEditText(todo.title);
        setVisible(true);
    }

    async function saveEdit() {
        if (!editId) return;

        const updatedTodos = todos.map((todo) =>
            todo.id === editId ? { ...todo, title: editText } : todo
        );

        setTodos(updatedTodos);
        await AsyncStorage.setItem("todos", JSON.stringify(updatedTodos));

        setVisible(false);
        setEditId(null);
        setEditText("");
    }
    
    return (
    <SafeAreaView style={{ flex: 1 }}>
        <Appbar.Header>
        <Appbar.BackAction onPress={() => {}} />
        <Appbar.Content title="Todo" />
        </Appbar.Header>

        <View style={{ padding: 16 }}>
        <Surface style={{ padding: 16, borderRadius: 12, elevation: 4 }}>
            <TextInput
            label="New Todo"
            onChangeText={setInput} 
            value={input}
            mode="outlined"
            right={<TextInput.Icon icon="plus" onPress={addTodo} />}
            />
        </Surface>

        <ScrollView style={{ marginTop: 16 }}>

            {todos.map((todo)=>(
                    <Surface key={todo.id} style={{ marginBottom: 12, borderRadius: 8, elevation: 2,
            }}>
                <List.Item
                title={todo.title}
                left={() => (
                <Checkbox status={ todo.completed ? "checked" : "unchecked"}
                onPress={() => toggleTodo(todo.id)}/>
            )}
            right={() => (
            <View style={{ flexDirection: "row", alignItems: "center"}}>
                <Button onPress={() => openEdit(todo)}>Edit</Button>
                <Button textColor="red" onPress={() => deleteTodo(todo.id)}>Delete</Button>
                </View>
                )}/>
                </Surface>
            ))}
        </ScrollView>
        </View>
        <Portal>
                <Modal
                    visible={visible}
                    onDismiss={() => setVisible(false)}
                    contentContainerStyle={{
                        backgroundColor: "white",
                        padding: 20,
                        margin: 20,
                        borderRadius: 12,
                    }}>

                    <Text style={{ fontSize: 16, marginBottom: 12 }}>
                        Edit Todo
                    </Text>

                    <TextInput
                        value={editText}
                        onChangeText={setEditText}
                        mode="outlined"
                        autoFocus/>

                    <Button
                        mode="contained"
                        style={{ marginTop: 16 }}
                        onPress={saveEdit}>
                        Save
                    </Button>
                </Modal>
            </Portal>
    </SafeAreaView>
    );
}