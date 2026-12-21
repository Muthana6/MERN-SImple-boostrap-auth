import {Button, Col, Container, Form, Row} from "react-bootstrap";
import {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import customFetch from "../utils/customFetch.js";
import {useRecipeContext} from "../../hooks/useRecipeContext.js";

const EditRecipe = () => {
    const {id} = useParams();
    const navigate = useNavigate();
    const {dispatch} = useRecipeContext();

    const [name, setName] = useState('')
    const [description, setDescription] = useState('')
    const [calories, setCalories] = useState(0)
    const [isFav, setIsFav] = useState(false)
    const [error, setError] = useState(null)
    const [loading, setLoading] = useState(true)

    // Load existing recipe and pre-fill the form
    useEffect(() => {
        const fetchRecipe = async () => {
            try {
                const {data} = await customFetch.get(`recipe/${id}`);
                setName(data.name || '')
                setDescription(data.description || '')
                setCalories(data.calories ?? 0)
                setIsFav(!!data.isFav)
            } catch (error) {
                setError(error?.response?.data?.msg || 'Failed to load recipe')
            } finally {
                setLoading(false)
            }
        };
        fetchRecipe();
    }, [id]);

    const submitHandler = async (e) => {
        e.preventDefault()
        try {
            const {data} = await customFetch.patch(`recipe/${id}`, {
                recipe: {name, description, calories, isFav}
            })
            dispatch({type: 'UPDATE_RECIPE', payload: data})
            navigate('/')
        } catch (error) {
            setError(error?.response?.data?.msg)
            return
        }
    }

    const handleDelete = async () => {
        if (!window.confirm('Delete this recipe?')) return
        try {
            await customFetch.delete(`recipe/${id}`);
            dispatch({type: 'DELETE_RECIPE', payload: id});
            navigate('/')
        } catch (error) {
            setError(error?.response?.data?.msg || 'Failed to delete recipe')
        }
    }

    const toggleFav = async () => {
        const nextIsFav = !isFav
        try {
            const {data} = await customFetch.patch(`recipe/${id}`, {
                recipe: {isFav: nextIsFav}
            })
            setIsFav(nextIsFav)
            dispatch({type: 'UPDATE_RECIPE', payload: data})
        } catch (error) {
            setError(error?.response?.data?.msg || 'Failed to update favourite')
        }
    }

    if (loading) return <Container className="mt-5"><p>Loading...</p></Container>

    return (
        <Container className="mt-5">
            <Row className="justify-content-md-center pt-4">
                <Col xs={12} md={6} className="pt-4">
                    <Container className="border border-secondary rounded mb-5 p-4 shadow">
                        <h2 className="text-muted mb-5">Edit Recipe</h2>

                        <Form onSubmit={submitHandler}>
                            <Form.Group className="mb-3">
                                <Form.Label>Name</Form.Label>
                                <Form.Control type="text"
                                              value={name}
                                              onChange={(e) => setName(e.target.value)}
                                              placeholder="Enter Name"/>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Calories Count</Form.Label>
                                <Form.Control type="number"
                                              value={calories}
                                              onChange={(e) => setCalories(e.target.value)}
                                              placeholder="Calories"/>
                            </Form.Group>

                            <Form.Group className="mb-3">
                                <Form.Label>Description</Form.Label>
                                <textarea
                                    className="form-control"
                                    rows="3"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Tell me something about your food...">
                                </textarea>
                            </Form.Group>

                            {error &&
                                <div className="mt-3">
                                    <p className="text-danger border border-danger rounded p-2">{error}</p>
                                </div>
                            }

                            <div className="d-grid gap-2 mt-4">
                                <Button variant="primary" type="submit">Save Changes</Button>
                                <Button variant={isFav ? "danger" : "outline-danger"}
                                        onClick={toggleFav} type="button">
                                    {isFav ? 'Remove from Favourites' : 'Add to Favourites'}
                                </Button>
                                <Button variant="outline-secondary"
                                        onClick={() => navigate('/')} type="button">
                                    Cancel
                                </Button>
                                <Button variant="danger" onClick={handleDelete} type="button">
                                    Delete Recipe
                                </Button>
                            </div>
                        </Form>
                    </Container>
                </Col>
            </Row>
        </Container>
    );
};

export default EditRecipe;

